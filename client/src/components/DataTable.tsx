import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronDown, ChevronRight, FileText } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface DataTableProps {
  columns?: string[];
  data?: Record<string, any>[];
  type?: 'tabular' | 'sandbox_tasks';
  tasks?: Array<{
    path: string;
    files?: Record<string, string>;
    error?: string;
  }>;
}

export function DataTable({ columns = [], data = [], type = 'tabular', tasks = [] }: DataTableProps) {
  const [selectedCell, setSelectedCell] = useState<{ value: string; column: string } | null>(null);

  const formatCellValue = (value: any): string => {
    if (value === null || value === undefined) return "-";
    if (typeof value === "object") return JSON.stringify(value);
    if (typeof value === "boolean") return value ? "true" : "false";
    return String(value);
  };

  if (type === 'sandbox_tasks') {
    return (
      <div className="space-y-4">
        {tasks.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No tasks found</p>
            </CardContent>
          </Card>
        ) : (
          tasks.map((task, index) => (
            <TaskCard key={index} task={task} index={index} />
          ))
        )}
      </div>
    );
  }

  return (
    <>
      <ScrollArea className="w-full border rounded-md">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column, idx) => (
                <TableHead
                  key={idx}
                  className="text-xs uppercase tracking-wide font-medium"
                  style={{ maxWidth: '250px' }}
                  data-testid={`header-${column}`}
                >
                  <div className="truncate">{column}</div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="text-center text-muted-foreground py-8"
                >
                  No data available
                </TableCell>
              </TableRow>
            ) : (
              data.map((row, rowIdx) => (
                <TableRow key={rowIdx} data-testid={`row-${rowIdx}`}>
                  {columns.map((column, colIdx) => {
                    const cellValue = formatCellValue(row[column]);
                    
                    return (
                      <TableCell
                        key={colIdx}
                        className="font-mono text-sm"
                        style={{ maxWidth: '250px' }}
                        data-testid={`cell-${rowIdx}-${column}`}
                      >
                        <TruncatedCell 
                          value={cellValue} 
                          onExpand={() => setSelectedCell({ value: cellValue, column })}
                        />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      <Dialog open={!!selectedCell} onOpenChange={(open) => !open && setSelectedCell(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-sm font-medium">{selectedCell?.column}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto -mx-6 px-6">
            <pre className="text-sm font-mono whitespace-pre-wrap break-words w-full">
              {selectedCell?.value}
            </pre>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function TruncatedCell({ value, onExpand }: { value: string; onExpand: () => void }) {
  const [isTruncated, setIsTruncated] = useState(false);
  const observerRef = useRef<ResizeObserver | null>(null);
  const elementRef = useRef<HTMLSpanElement | null>(null);

  // Callback ref that sets up observation whenever the element is mounted
  const contentRef = (element: HTMLSpanElement | null) => {
    // Cleanup previous observer
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }

    elementRef.current = element;

    if (!element) return;

    const checkTruncation = () => {
      const isOverflowing = element.scrollWidth > element.clientWidth;
      setIsTruncated(isOverflowing);
    };

    // Initial check
    checkTruncation();

    // Set up new observer
    observerRef.current = new ResizeObserver(checkTruncation);
    observerRef.current.observe(element);
  };

  // Handle window resize separately to ensure proper cleanup
  useEffect(() => {
    const handleResize = () => {
      const element = elementRef.current;
      if (element) {
        const isOverflowing = element.scrollWidth > element.clientWidth;
        setIsTruncated(isOverflowing);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  return (
    <div className="w-full">
      {isTruncated ? (
        <button
          className="w-full text-left hover-elevate active-elevate-2 rounded px-1 -mx-1"
          onClick={onExpand}
          type="button"
          data-testid="button-expand-cell"
        >
          <span ref={contentRef} className="truncate block">
            {value}
          </span>
        </button>
      ) : (
        <span ref={contentRef} className="truncate block">
          {value}
        </span>
      )}
    </div>
  );
}

function TaskCard({ task, index }: { task: any; index: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const fileEntries = task.files ? Object.entries(task.files) : [];

  return (
    <Card data-testid={`task-card-${index}`}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger className="w-full" data-testid={`button-toggle-task-${index}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center gap-2">
              {isOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
              <CardTitle className="text-sm font-medium">
                {task.path}
              </CardTitle>
            </div>
            <span className="text-xs text-muted-foreground">
              {fileEntries.length} file{fileEntries.length !== 1 ? 's' : ''}
            </span>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent>
            {task.error ? (
              <p className="text-sm text-destructive" data-testid={`text-error-${index}`}>
                Error: {task.error}
              </p>
            ) : fileEntries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No files in this task</p>
            ) : (
              <div className="space-y-3">
                {fileEntries.map(([filename, content], fileIdx) => (
                  <FileViewer
                    key={fileIdx}
                    filename={filename}
                    content={content as string}
                    taskIndex={index}
                    fileIndex={fileIdx}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

function FileViewer({ filename, content, taskIndex, fileIndex }: { 
  filename: string; 
  content: string;
  taskIndex: number;
  fileIndex: number;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLongContent = content.length > 500;
  const displayContent = isExpanded || !isLongContent ? content : content.substring(0, 500) + "...";

  return (
    <div className="border rounded-md p-3" data-testid={`file-viewer-${taskIndex}-${fileIndex}`}>
      <div className="flex items-center gap-2 mb-2">
        <FileText className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium font-mono" data-testid={`text-filename-${taskIndex}-${fileIndex}`}>
          {filename}
        </span>
      </div>
      <pre className="text-xs bg-muted p-3 rounded overflow-x-auto font-mono whitespace-pre-wrap break-words">
        {displayContent}
      </pre>
      {isLongContent && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs text-primary mt-2 hover:underline"
          data-testid={`button-expand-${taskIndex}-${fileIndex}`}
        >
          {isExpanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}
