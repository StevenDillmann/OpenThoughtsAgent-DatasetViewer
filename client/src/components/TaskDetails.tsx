import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileViewer } from "./FileViewer";
import { DataTable } from "./DataTable";

interface FileContent {
  filename: string;
  content: string;
  language?: string;
}

interface TaskDetailsProps {
  taskPath: string;
  metadata: Record<string, any>;
  files: FileContent[];
}

export function TaskDetails({ taskPath, metadata, files }: TaskDetailsProps) {
  const metadataArray = Object.entries(metadata).map(([key, value]) => ({
    property: key,
    value: String(value),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-2" data-testid="text-task-path">
          {taskPath}
        </h3>
        <p className="text-sm text-muted-foreground">
          Task details and extracted files
        </p>
      </div>

      <Tabs defaultValue="files" className="w-full">
        <TabsList data-testid="tabs-task-details">
          <TabsTrigger value="files" data-testid="tab-files">
            Files ({files.length})
          </TabsTrigger>
          <TabsTrigger value="metadata" data-testid="tab-metadata">
            Metadata
          </TabsTrigger>
        </TabsList>

        <TabsContent value="files" className="mt-6">
          <FileViewer files={files} />
        </TabsContent>

        <TabsContent value="metadata" className="mt-6">
          <DataTable
            columns={["property", "value"]}
            data={metadataArray}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
