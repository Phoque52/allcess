import "server-only";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdminEmail } from "@/lib/outreach/config";

/**
 * For every admin page and action. Anyone else gets a plain 404, so the
 * admin area doesn't even confirm it exists.
 */
export async function requireAdmin(): Promise<{ id: string; email: string }> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, emailVerified: true },
  });
  if (!user || !user.emailVerified || !isAdminEmail(user.email)) notFound();
  return { id: user.id, email: user.email };
}
