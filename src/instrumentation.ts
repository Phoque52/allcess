// Next.js calls this once when the server process starts (see
// https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation).
// It's the one reliable startup hook the App Router gives us, which is why
// the scan scheduler's interval timer gets kicked off from here rather than
// from some page or API route that may or may not have run yet.
export async function register() {
  // Not while building. The scheduler starts timers and reaches for the
  // database straight away, and during `next build` there is no database,
  // only a placeholder address; an open timer can also keep a build worker
  // from exiting.
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startScheduler } = await import("@/lib/scheduler");
    startScheduler();
    const { startOutreachWorker } = await import("@/lib/outreach/sender");
    startOutreachWorker();
  }
}
