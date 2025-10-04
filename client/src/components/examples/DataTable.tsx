import { DataTable } from "../DataTable";

export default function DataTableExample() {
  const columns = ["path", "task_id", "status", "created_at"];
  const data = [
    {
      path: "tasks/sandbox-001",
      task_id: "abc123",
      status: "completed",
      created_at: "2025-01-15",
    },
    {
      path: "tasks/sandbox-002",
      task_id: "def456",
      status: "pending",
      created_at: "2025-01-16",
    },
    {
      path: "tasks/sandbox-003",
      task_id: "ghi789",
      status: "running",
      created_at: "2025-01-17",
    },
  ];

  return (
    <div className="p-8">
      <DataTable columns={columns} data={data} />
    </div>
  );
}
