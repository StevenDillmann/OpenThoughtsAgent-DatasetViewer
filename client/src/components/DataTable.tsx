import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface DataTableProps {
  columns: string[];
  data: Record<string, any>[];
}

export function DataTable({ columns, data }: DataTableProps) {
  const formatCellValue = (value: any): string => {
    if (value === null || value === undefined) return "-";
    if (typeof value === "object") return JSON.stringify(value);
    if (typeof value === "boolean") return value ? "true" : "false";
    return String(value);
  };

  return (
    <ScrollArea className="w-full border rounded-md">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((column, idx) => (
              <TableHead
                key={idx}
                className="text-xs uppercase tracking-wide font-medium whitespace-nowrap"
                data-testid={`header-${column}`}
              >
                {column}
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
                {columns.map((column, colIdx) => (
                  <TableCell
                    key={colIdx}
                    className="font-mono text-sm whitespace-nowrap"
                    data-testid={`cell-${rowIdx}-${column}`}
                  >
                    {formatCellValue(row[column])}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
