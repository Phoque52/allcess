import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Never cached: a stale "ok" is worse than no answer.
export const dynamic = "force-dynamic";

/**
 * Railway polls this before moving traffic to a new deploy. It checks the
 * database as well as the process, because a server that boots but can't
 * reach Postgres would pass a process-only check and then fail every page.
 */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "database unreachable" }, { status: 503 });
  }
}
