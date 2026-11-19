import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";

/**
 * Sending through Zoho Mail's web API.
 *
 * Railway blocks outgoing SMTP on its smaller plans, so the mailbox can't be
 * reached on port 465 from the server. The API goes over HTTPS instead and
 * the message still leaves from the real hello@ mailbox, signed with the
 * domain's DKIM key, and lands in its Sent folder like one typed in webmail.
 *
 * Connecting: a "Self Client" in Zoho's API console gives a client ID, a
 * client secret and a one-time code. The Outreach page trades the code for a
 * refresh token here on the server, so neither secret passes through anything
 * else, and stores both encrypted.
 */

export const ZOHO_SCOPES = "ZohoMail.messages.CREATE,ZohoMail.accounts.READ";

const REGIONS: Record<string, { accounts: string; mail: string; console: string }> = {
  eu: { accounts: "https://accounts.zoho.eu", mail: "https://mail.zoho.eu", console: "https://api-console.zoho.eu" },
  com: { accounts: "https://accounts.zoho.com", mail: "https://mail.zoho.com", console: "https://api-console.zoho.com" },
  in: { accounts: "https://accounts.zoho.in", mail: "https://mail.zoho.in", console: "https://api-console.zoho.in" },
};

export function zohoRegion(): string {
  const r = process.env.OUTREACH_ZOHO_REGION?.trim().toLowerCase();
  return r && r in REGIONS ? r : "eu";
}

export function zohoConsoleUrl(): string {
  return REGIONS[zohoRegion()].console;
}

// --- Encryption of the stored secrets --------------------------------------

function key(): Buffer {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set.");
  return createHash("sha256").update(`outreach-mailbox:${secret}`).digest();
}

function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}

function decrypt(stored: string): string {
  const [iv, tag, data] = stored.split(".").map((p) => Buffer.from(p, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

// --- OAuth -----------------------------------------------------------------

interface TokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  error?: string;
}

async function tokenRequest(region: string, params: Record<string, string>): Promise<TokenResponse> {
  const res = await fetch(`${REGIONS[region].accounts}/oauth/v2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
    signal: AbortSignal.timeout(20_000),
  });
  return (await res.json().catch(() => ({ error: `HTTP ${res.status}` }))) as TokenResponse;
}

const tokenCache = globalThis as unknown as { zohoAccess?: { token: string; expires: number } };

async function accessToken(mailbox: MailboxRow): Promise<string> {
  const cached = tokenCache.zohoAccess;
  if (cached && cached.expires > Date.now() + 60_000) return cached.token;
  const res = await tokenRequest(mailbox.region, {
    grant_type: "refresh_token",
    client_id: mailbox.clientId,
    client_secret: decrypt(mailbox.clientSecretEncrypted),
    refresh_token: decrypt(mailbox.refreshTokenEncrypted),
  });
  if (!res.access_token) throw new Error(`Zoho refused the saved login (${res.error ?? "no token"}). Connect the mailbox again.`);
  tokenCache.zohoAccess = { token: res.access_token, expires: Date.now() + (res.expires_in ?? 3600) * 1000 };
  return res.access_token;
}

// --- Mail API --------------------------------------------------------------

interface ZohoResponse<T> {
  status?: { code?: number; description?: string };
  data?: T & { errorCode?: string; moreInfo?: string };
}

async function mailApi<T>(
  region: string,
  token: string,
  path: string,
  body?: Record<string, unknown>
): Promise<{ ok: boolean; status: number; json: ZohoResponse<T> }> {
  const res = await fetch(`${REGIONS[region].mail}/api${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Zoho-oauthtoken ${token}`,
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30_000),
  });
  const json = (await res.json().catch(() => ({}))) as ZohoResponse<T>;
  const code = json.status?.code ?? res.status;
  return { ok: res.ok && code >= 200 && code < 300, status: code, json };
}

function describe(json: ZohoResponse<unknown>, status: number): string {
  const parts = [json.status?.description, json.data?.errorCode, json.data?.moreInfo].filter(Boolean);
  return `Zoho: ${parts.join(", ") || `HTTP ${status}`}`;
}

interface ZohoAccount {
  accountId: string;
  primaryEmailAddress?: string;
  mailboxAddress?: string;
  emailAddress?: { mailId?: string }[];
  sendMailDetails?: { fromAddress?: string }[];
}

function addressesOf(a: ZohoAccount): string[] {
  return [
    a.primaryEmailAddress,
    a.mailboxAddress,
    ...(a.emailAddress ?? []).map((e) => e.mailId),
    ...(a.sendMailDetails ?? []).map((s) => s.fromAddress),
  ]
    .filter((x): x is string => Boolean(x))
    .map((x) => x.toLowerCase());
}

type MailboxRow = NonNullable<Awaited<ReturnType<typeof getMailbox>>>;

export function getMailbox() {
  return prisma.outreachMailbox.findUnique({ where: { id: "default" } });
}

/**
 * Trades the console's one-time code for a lasting login, finds the account
 * that owns `email`, and saves it. Returns an error message, or null.
 */
export async function connectZoho(input: {
  clientId: string;
  clientSecret: string;
  code: string;
  email: string;
}): Promise<string | null> {
  const region = zohoRegion();
  const res = await tokenRequest(region, {
    grant_type: "authorization_code",
    client_id: input.clientId,
    client_secret: input.clientSecret,
    code: input.code,
  });
  if (res.error || !res.access_token) {
    if (res.error === "invalid_code") return "That code has expired or was already used. Generate a new one and paste it within 10 minutes.";
    if (res.error === "invalid_client") return "Zoho doesn't recognise that client ID and secret. Copy them again from the Client Secret tab.";
    return `Zoho said: ${res.error ?? "no token"}.`;
  }
  if (!res.refresh_token) {
    return "Zoho gave no lasting login. Generate a new code (a code can only be used once) and try again.";
  }

  const accounts = await mailApi<ZohoAccount[]>(region, res.access_token, "/accounts");
  if (!accounts.ok || !Array.isArray(accounts.json.data)) return describe(accounts.json, accounts.status);
  const wanted = input.email.toLowerCase();
  const account = accounts.json.data.find((a) => addressesOf(a).includes(wanted));
  if (!account) {
    const found = accounts.json.data.flatMap(addressesOf);
    return `That login belongs to ${found[0] ?? "another account"}, not ${input.email}. Sign in to Zoho as ${input.email} and make the code there.`;
  }

  const data = {
    provider: "zoho",
    region,
    email: wanted,
    accountId: String(account.accountId),
    clientId: input.clientId,
    clientSecretEncrypted: encrypt(input.clientSecret),
    refreshTokenEncrypted: encrypt(res.refresh_token),
  };
  await prisma.outreachMailbox.upsert({ where: { id: "default" }, create: { id: "default", ...data }, update: data });
  tokenCache.zohoAccess = { token: res.access_token, expires: Date.now() + (res.expires_in ?? 3600) * 1000 };
  return null;
}

export async function disconnectZoho(): Promise<void> {
  await prisma.outreachMailbox.deleteMany({});
  tokenCache.zohoAccess = undefined;
}

interface SentData {
  messageId?: string | number;
  mailId?: string;
}

/**
 * Sends one plain-text email. With `replyTo`, the provider id of an earlier
 * email in the thread, it goes as a reply so it threads under the first one;
 * if Zoho won't do that it falls back to a new message with the same subject.
 */
export async function sendViaZoho(
  mailbox: MailboxRow,
  message: { to: string; subject: string; text: string; replyTo?: string | null }
): Promise<{ ok: true; providerId: string | null; messageId: string | null } | { ok: false; error: string }> {
  const token = await accessToken(mailbox);
  const body = {
    fromAddress: mailbox.email,
    toAddress: message.to,
    subject: message.subject,
    content: message.text,
    mailFormat: "plaintext",
    askReceipt: "no",
  };

  let result =
    message.replyTo != null
      ? await mailApi<SentData>(
          mailbox.region,
          token,
          `/accounts/${mailbox.accountId}/messages/${encodeURIComponent(message.replyTo)}`,
          { ...body, action: "reply" }
        )
      : null;
  if (!result?.ok) {
    result = await mailApi<SentData>(mailbox.region, token, `/accounts/${mailbox.accountId}/messages`, body);
  }
  if (!result.ok) return { ok: false, error: describe(result.json, result.status) };

  const data = result.json.data ?? {};
  return {
    ok: true,
    providerId: data.messageId != null ? String(data.messageId) : null,
    messageId: data.mailId ?? null,
  };
}
