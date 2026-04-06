import { Skeleton, SkeletonText, SkeletonCircle } from '@/components/ui/Skeleton';

export function PhysioCardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center gap-4">
        <SkeletonCircle className="h-14 w-14 flex-shrink-0" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonText className="w-24" />
          <SkeletonText className="w-32" />
          <SkeletonText className="w-20" />
        </div>
        <Skeleton className="h-6 w-16 flex-shrink-0" />
      </div>
    </div>
  );
}

export function PhysioCardSkeletonGrid() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <PhysioCardSkeleton key={i} />
      ))}
    </div>
  );
}
