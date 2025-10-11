import { ChevronRight, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface DatasetCardProps {
  name: string;
  onClick: () => void;
  datasetId?: string;
}

export function DatasetCard({
  name,
  onClick,
  datasetId,
}: DatasetCardProps) {
  const huggingFaceUrl = datasetId 
    ? `https://huggingface.co/datasets/${datasetId}`
    : null;

  const handleExternalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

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
        <div className="flex items-center gap-2 flex-shrink-0">
          {huggingFaceUrl && (
            <Button
              variant="ghost"
              size="icon"
              asChild
              onClick={handleExternalClick}
              data-testid={`button-huggingface-${name}`}
            >
              <a
                href={huggingFaceUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View dataset on HuggingFace"
                title="View on HuggingFace"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>
    </Card>
  );
}
