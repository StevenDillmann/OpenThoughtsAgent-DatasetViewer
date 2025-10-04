import { useState } from "react";
import { RowCountSelector } from "../RowCountSelector";

export default function RowCountSelectorExample() {
  const [rowCount, setRowCount] = useState(5);

  return (
    <div className="p-8">
      <RowCountSelector
        value={rowCount}
        onChange={(value) => {
          setRowCount(value);
          console.log("Row count changed to:", value);
        }}
      />
      <p className="mt-4 text-sm text-muted-foreground">
        Selected: {rowCount} rows
      </p>
    </div>
  );
}
