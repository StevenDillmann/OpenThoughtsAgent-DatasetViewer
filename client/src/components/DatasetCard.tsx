import { Calendar, Download, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";

interface DatasetCardProps {
  name: string;
  lastModified: string;
  downloads: number;
  onClick: () => void;
}

export function DatasetCard({
  name,
  lastModified,
  downloads,
  onClick,
}: DatasetCardProps) {
  const formatDownloads = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <Card
      className="p-6 cursor-pointer hover-elevate active-elevate-2 transition-colors"
      onClick={onClick}
      data-testid={`card-dataset-${name}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold mb-2 text-base truncate" data-testid={`text-dataset-name-${name}`}>
            {name}
          </h3>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span data-testid={`text-last-modified-${name}`}>{lastModified}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Download className="h-3.5 w-3.5" />
              <span data-testid={`text-downloads-${name}`}>{formatDownloads(downloads)}</span>
            </div>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
      </div>
    </Card>
  );
}
