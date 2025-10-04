import { Skeleton } from "@/components/ui/skeleton";

interface LoadingSkeletonProps {
  type: "list" | "table";
  count?: number;
}

export function LoadingSkeleton({ type, count = 5 }: LoadingSkeletonProps) {
  if (type === "list") {
    return (
      <div className="space-y-4" data-testid="loading-skeleton-list">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="border rounded-md p-6 space-y-3">
            <Skeleton className="h-5 w-3/4" />
            <div className="flex gap-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="border rounded-md p-4 space-y-3" data-testid="loading-skeleton-table">
      <div className="flex gap-4 mb-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-4 w-24" />
        ))}
      </div>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex gap-4">
          {Array.from({ length: 4 }).map((_, colIdx) => (
            <Skeleton key={colIdx} className="h-8 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}
