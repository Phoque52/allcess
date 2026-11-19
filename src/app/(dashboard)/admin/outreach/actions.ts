"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ProspectKind, ProspectStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/outreach/admin";
import { csvToObjects } from "@/lib/outreach/csv";
import { fromEmail } from "@/lib/outreach/config";
import { connectZoho, disconnectZoho } from "@/lib/outreach/zoho";
import {
  addProspects,
  approveDrafts,
  setProspectStatus,
  startProspectScan,
  type NewProspect,
} from "@/lib/outreach/prospects";

const BASE = "/admin/outreach";

function kindOf(value: string | undefined): ProspectKind {
  return /agency|studio|freelance/i.test(value ?? "") ? "AGENCY" : "STORE";
}

/** Import from pasted CSV: website,name,type,email,contact_name,country,source,notes */
export async function importProspects(formData: FormData) {
  await requireAdmin();
  const text = String(formData.get("csv") ?? "");
  const rows: NewProspect[] = csvToObjects(text).map((r) => ({
    site: r.website || r.site || r.url || r.domain || "",
    name: r.name || r.company,
    kind: kindOf(r.type || r.kind),
    email: r.email || r.contact_email || "",
    contactName: r.contact_name || r.contact,
    country: r.country,
    source: r.source,
    notes: r.notes,
  }));
  const result = await addProspects(rows);
  revalidatePath(BASE);
  const skipped = result.skipped.map((s) => `${s.site}: ${s.reason}`).join(" | ");
  redirect(`${BASE}?imported=${result.added}${skipped ? `&skipped=${encodeURIComponent(skipped)}` : ""}`);
}

export async function addOneProspect(formData: FormData) {
  await requireAdmin();
  const result = await addProspects([
    {
      site: String(formData.get("site") ?? ""),
      name: String(formData.get("name") ?? ""),
      kind: kindOf(String(formData.get("kind") ?? "")),
      email: String(formData.get("email") ?? ""),
      contactName: String(formData.get("contactName") ?? ""),
      source: String(formData.get("source") ?? ""),
    },
  ]);
  revalidatePath(BASE);
  const skipped = result.skipped.map((s) => `${s.site}: ${s.reason}`).join(" | ");
  redirect(`${BASE}?imported=${result.added}${skipped ? `&skipped=${encodeURIComponent(skipped)}` : ""}`);
}

export async function approveSelected(formData: FormData) {
  await requireAdmin();
  const ids = formData.getAll("emailId").map(String);
  const approved = ids.length ? await approveDrafts(ids) : 0;
  revalidatePath(BASE);
  redirect(`${BASE}?approved=${approved}`);
}

export async function saveDraft(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("emailId"));
  const subject = String(formData.get("subject") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const email = await prisma.outreachEmail.findUnique({ where: { id }, select: { prospectId: true, status: true } });
  if (!email || email.status !== "DRAFT" || !subject || !body) return;
  await prisma.outreachEmail.update({ where: { id }, data: { subject, body } });
  revalidatePath(`${BASE}/${email.prospectId}`);
  redirect(`${BASE}/${email.prospectId}?saved=1`);
}

/** Puts a queued email back to draft, or cancels a draft. */
export async function unqueueOrCancel(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("emailId"));
  const email = await prisma.outreachEmail.findUnique({ where: { id } });
  if (!email) return;
  if (email.status === "QUEUED") {
    await prisma.outreachEmail.update({ where: { id }, data: { status: "DRAFT", approvedAt: null, sendAfter: null } });
  } else if (email.status === "DRAFT") {
    await prisma.outreachEmail.update({ where: { id }, data: { status: "CANCELLED" } });
  }
  revalidatePath(BASE);
  revalidatePath(`${BASE}/${email.prospectId}`);
}

/** A failed email goes back to draft, to be checked and approved again. */
export async function retryFailed(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("emailId"));
  const email = await prisma.outreachEmail.findUnique({ where: { id } });
  if (!email || email.status !== "FAILED") return;
  await prisma.outreachEmail.update({ where: { id }, data: { status: "DRAFT", error: null, sendAfter: null } });
  revalidatePath(`${BASE}/${email.prospectId}`);
}

const SETTABLE: ProspectStatus[] = ["REPLIED", "CUSTOMER", "NOT_INTERESTED", "BOUNCED", "SKIPPED"];

export async function markStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("prospectId"));
  const status = String(formData.get("status")) as ProspectStatus;
  if (!SETTABLE.includes(status)) return;
  await setProspectStatus(id, status);
  revalidatePath(BASE);
  revalidatePath(`${BASE}/${id}`);
}

export async function rescan(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("prospectId"));
  const prospect = await prisma.prospect.findUnique({ where: { id } });
  if (!prospect || !["NEW", "SKIPPED", "READY"].includes(prospect.status)) return;
  // A fresh scan means a fresh first email: drop the unsent draft.
  await prisma.outreachEmail.updateMany({
    where: { prospectId: id, kind: "FIRST", status: "DRAFT" },
    data: { status: "CANCELLED" },
  });
  await startProspectScan(id);
  revalidatePath(`${BASE}/${id}`);
}

export async function deleteProspect(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("prospectId"));
  const prospect = await prisma.prospect.findUnique({ where: { id } });
  if (!prospect) return;
  // Never delete someone who has been emailed: the record is what proves
  // when they were contacted and keeps them from being added again.
  const sent = await prisma.outreachEmail.count({ where: { prospectId: id, status: "SENT" } });
  if (sent > 0) return;
  await prisma.$transaction([
    prisma.prospect.delete({ where: { id } }),
    ...(prospect.siteId ? [prisma.site.delete({ where: { id: prospect.siteId } })] : []),
  ]);
  redirect(BASE);
}

/** Connects the Zoho mailbox from the Self Client's ID, secret and one-time code. */
export async function connectMailbox(formData: FormData) {
  await requireAdmin();
  const clientId = String(formData.get("clientId") ?? "").trim();
  const clientSecret = String(formData.get("clientSecret") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim();
  if (!clientId || !clientSecret || !code) {
    redirect(`${BASE}?mailbox_error=${encodeURIComponent("Fill in all three boxes.")}#mailbox`);
  }
  const error = await connectZoho({ clientId, clientSecret, code, email: fromEmail() });
  revalidatePath(BASE);
  redirect(error ? `${BASE}?mailbox_error=${encodeURIComponent(error)}#mailbox` : `${BASE}?mailbox=connected`);
}

export async function disconnectMailbox() {
  await requireAdmin();
  await disconnectZoho();
  revalidatePath(BASE);
  redirect(`${BASE}#mailbox`);
}
