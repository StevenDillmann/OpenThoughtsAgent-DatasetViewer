import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";

interface DatasetCardProps {
  name: string;
  onClick: () => void;
}

export function DatasetCard({
  name,
  onClick,
}: DatasetCardProps) {
  return (
    <Card
      className="p-6 cursor-pointer hover-elevate active-elevate-2 transition-colors"
      onClick={onClick}
      data-testid={`card-dataset-${name}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base truncate" data-testid={`text-dataset-name-${name}`}>
            {name}
          </h3>
        </div>
        <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
      </div>
    </Card>
  );
}
