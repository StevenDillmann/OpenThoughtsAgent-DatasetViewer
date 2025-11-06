import { Database, Search } from "lucide-react";

interface EmptyStateProps {
  type: "search" | "no-data";
  message?: string;
}

export function EmptyState({ type, message }: EmptyStateProps) {
  const content = {
    search: {
      icon: <Search className="h-12 w-12 text-muted-foreground/50" />,
      title: "Search to get started",
      description:
        message || "Enter a dataset name to explore parquet data from ML Foundations and DC Agent",
    },
    "no-data": {
      icon: <Database className="h-12 w-12 text-muted-foreground/50" />,
      title: "No datasets found",
      description: message || "Try adjusting your search query",
    },
  };

  const { icon, title, description } = content[type];

  return (
    <div
      className="flex flex-col items-center justify-center py-16 text-center"
      data-testid="empty-state"
    >
      <div className="mb-4">{icon}</div>
      <h3 className="text-lg font-semibold mb-2" data-testid="text-empty-title">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-md" data-testid="text-empty-description">
        {description}
      </p>
    </div>
  );
}
