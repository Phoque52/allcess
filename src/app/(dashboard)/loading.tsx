import { Skeleton, CardSkeleton } from "@/components/ui/Skeleton";

/**
 * Shown while any dashboard route resolves. Every page in this group starts
 * with a header and a card, so one shared shape covers them all and keeps
 * navigation from flashing an empty screen.
 */
export default function DashboardLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading">
      <div className="space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-56" />
      </div>
      <CardSkeleton lines={2} />
      <CardSkeleton lines={4} />
    </div>
  );
}
