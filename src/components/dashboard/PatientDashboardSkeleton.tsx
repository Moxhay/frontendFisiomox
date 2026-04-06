import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';

function AppointmentRowSkeleton({ isFirst = false }: { isFirst?: boolean }) {
  return (
    <div
      className={`flex items-center gap-4 rounded-lg border p-4 ${
        isFirst ? 'border-primary/30 bg-primary-light/30' : 'border-border bg-card'
      }`}
    >
      <div className="w-12 flex-shrink-0 text-center">
        <Skeleton className={`mx-auto h-8 w-8 ${isFirst ? 'bg-primary/20' : ''}`} />
      </div>
      <div className="flex flex-col items-center self-stretch">
        <Skeleton className={`h-3 w-3 rounded-full ${isFirst ? 'bg-primary/30' : ''}`} />
        <Skeleton className={`w-px flex-1 ${isFirst ? 'bg-primary/20' : ''}`} />
      </div>
      <div className="flex flex-1 items-center justify-between gap-4">
        <div className="space-y-2">
          <SkeletonText className={`w-32 ${isFirst ? 'bg-primary/20' : ''}`} />
          <SkeletonText className="w-24" />
        </div>
        <Skeleton className={`h-5 w-16 ${isFirst ? 'bg-primary/20' : ''}`} />
      </div>
    </div>
  );
}

export function PatientDashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>

      <div className="space-y-6">
        <Skeleton className="h-4 w-24" />

        <div className="space-y-1">
          <AppointmentRowSkeleton isFirst />
          <AppointmentRowSkeleton />
          <AppointmentRowSkeleton />
        </div>
      </div>

      <div className="flex items-center justify-center gap-8">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-40" />
      </div>
    </div>
  );
}

export function PatientEmptyStateSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-4">
                <Skeleton className="h-14 w-14 flex-shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-6 w-16 flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
