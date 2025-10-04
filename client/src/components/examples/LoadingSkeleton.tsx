import { LoadingSkeleton } from "../LoadingSkeleton";

export default function LoadingSkeletonExample() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h3 className="text-sm font-medium mb-4">List Skeleton</h3>
        <LoadingSkeleton type="list" count={3} />
      </div>
      <div>
        <h3 className="text-sm font-medium mb-4">Table Skeleton</h3>
        <LoadingSkeleton type="table" count={5} />
      </div>
    </div>
  );
}
