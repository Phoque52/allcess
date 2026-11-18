import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { btnPrimary, card } from "@/lib/styles";

export const dynamic = "force-dynamic";
export const metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

export default async function UnsubscribePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ done?: string }>;
}) {
  const { token } = await params;
  const { done } = await searchParams;
  const prospect = await prisma.prospect.findUnique({
    where: { token },
    select: { contactEmail: true, status: true },
  });
  if (!prospect) notFound();

  const unsubscribed = done === "1" || prospect.status === "UNSUBSCRIBED";

  return (
    <div className={`${card} p-8 sm:p-10`}>
      {unsubscribed ? (
        <>
          <CheckCircle2 size={28} aria-hidden="true" className="text-rust-deep" />
          <h1 className="mt-4 text-2xl font-semibold">You won&apos;t hear from us again</h1>
          <p className="mt-3 text-sm leading-6 text-ink/70">
            {prospect.contactEmail} is off our list for good. Sorry for the interruption.
          </p>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-semibold">Stop emails from Allcess?</h1>
          <p className="mt-3 text-sm leading-6 text-ink/70">
            We&apos;ll never email {prospect.contactEmail} again.
          </p>
          <form action={`/api/outreach/unsubscribe/${encodeURIComponent(token)}`} method="post" className="mt-6">
            <button type="submit" className={btnPrimary}>
              Unsubscribe
            </button>
          </form>
        </>
      )}
    </div>
  );
}
