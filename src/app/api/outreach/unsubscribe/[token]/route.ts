import { NextResponse } from "next/server";
import { unsubscribeByToken } from "@/lib/outreach/prospects";
import { SITE_URL } from "@/lib/site-meta";

/**
 * Opt-out endpoint.
 *
 * POST is RFC 8058 one-click unsubscribe: Gmail and Yahoo call it directly
 * when someone presses their own "Unsubscribe" button, with no page shown.
 * The opt-out page's button posts here too. A GET (a mail client following
 * the header as a link) just shows that page, so link scanners that open
 * every URL in a message can't unsubscribe anyone by accident.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await unsubscribeByToken(token);
  // A form post gets sent back to the page; mailbox providers ignore the body.
  return NextResponse.redirect(`${SITE_URL}/unsubscribe/${encodeURIComponent(token)}?done=1`, 303);
}

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return NextResponse.redirect(`${SITE_URL}/unsubscribe/${encodeURIComponent(token)}`, 303);
}
