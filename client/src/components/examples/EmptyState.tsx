import { EmptyState } from "../EmptyState";

export default function EmptyStateExample() {
  return (
    <div className="p-8 space-y-8">
      <div className="border rounded-md">
        <EmptyState type="search" />
      </div>
      <div className="border rounded-md">
        <EmptyState type="no-data" />
      </div>
    </div>
  );
}
