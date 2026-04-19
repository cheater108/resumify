export default function DashboardSkeleton() {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      {[0, 1].map((col) => (
        <div key={col} className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="h-4 w-36 rounded bg-muted animate-pulse" />
            <div className="h-7 w-14 rounded-lg bg-muted animate-pulse" />
          </div>
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="h-3.5 w-40 rounded bg-muted animate-pulse" />
                  <div className="h-3 w-28 rounded bg-muted animate-pulse" />
                </div>
                <div className="h-5 w-16 rounded-full bg-muted animate-pulse shrink-0" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
