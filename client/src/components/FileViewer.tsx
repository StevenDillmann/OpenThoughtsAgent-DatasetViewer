import { File, FileCode } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface FileContent {
  filename: string;
  content: string;
  language?: string;
}

interface FileViewerProps {
  files: FileContent[];
}

export function FileViewer({ files }: FileViewerProps) {
  if (files.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No files to display
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {files.map((file, idx) => (
        <Card key={idx} className="overflow-hidden" data-testid={`file-viewer-${file.filename}`}>
          <div className="bg-muted/50 px-4 py-3 border-b flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 min-w-0">
              {file.filename.toLowerCase().includes("docker") ? (
                <FileCode className="h-4 w-4 text-primary flex-shrink-0" />
              ) : (
                <File className="h-4 w-4 text-primary flex-shrink-0" />
              )}
              <span className="font-mono text-sm font-medium truncate" data-testid={`text-filename-${file.filename}`}>
                {file.filename}
              </span>
            </div>
            {file.language && (
              <Badge variant="secondary" className="text-xs">
                {file.language}
              </Badge>
            )}
          </div>
          <ScrollArea className="h-64">
            <pre className="p-4 text-sm font-mono whitespace-pre-wrap" data-testid={`text-file-content-${file.filename}`}>
              {file.content}
            </pre>
          </ScrollArea>
        </Card>
      ))}
    </div>
  );
}
