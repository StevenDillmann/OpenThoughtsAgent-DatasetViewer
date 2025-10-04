import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { SearchInput } from "@/components/SearchInput";
import { DatasetCard } from "@/components/DatasetCard";
import { DataTable } from "@/components/DataTable";
import { RowCountSelector } from "@/components/RowCountSelector";
import { EmptyState } from "@/components/EmptyState";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { ParquetFile } from "@shared/schema";
import { DATASETS } from "@shared/datasets";

function formatLastModified(dateString?: string): string {
  if (!dateString) return "Unknown";
  
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? "s" : ""} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
    
    return date.toLocaleDateString();
  } catch {
    return "Unknown";
  }
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const [selectedParquetFile, setSelectedParquetFile] = useState<ParquetFile | null>(null);
  const [rowCount, setRowCount] = useState(5);

  const datasets = DATASETS.map(name => ({ id: name, name }));

  const { data: parquetFiles = [], isLoading: parquetFilesLoading } = useQuery<ParquetFile[]>({
    queryKey: ["/api/datasets", selectedDataset, "parquet"],
    enabled: !!selectedDataset,
  });

  const { 
    data: parquetData, 
    isLoading: parquetDataLoading,
    refetch: refetchParquetData 
  } = useQuery<{ 
    type?: 'tabular' | 'sandbox_tasks';
    rows?: any[]; 
    columns?: string[]; 
    totalFetched?: number;
    tasks?: any[];
    totalTasks?: number;
  } | null>({
    queryKey: ["/api/parquet/rows", selectedParquetFile?.url, rowCount],
    queryFn: async () => {
      if (!selectedParquetFile?.url) return null;
      
      const response = await apiRequest(
        "POST",
        "/api/parquet/rows",
        { 
          url: selectedParquetFile.url,
          rowCount 
        }
      );
      return await response.json();
    },
    enabled: !!selectedParquetFile,
  });

  useEffect(() => {
    if (selectedParquetFile) {
      refetchParquetData();
    }
  }, [rowCount, refetchParquetData, selectedParquetFile]);

  const filteredDatasets = datasets.filter((dataset) =>
    dataset.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDatasetClick = (datasetId: string) => {
    const encodedId = datasetId.replace(/\//g, "--");
    setSelectedDataset(encodedId);
    setSelectedParquetFile(null);
  };

  const handleBackToList = () => {
    setSelectedDataset(null);
    setSelectedParquetFile(null);
  };

  const handleParquetFileSelect = (file: ParquetFile) => {
    setSelectedParquetFile(file);
  };

  const handleBackToFiles = () => {
    setSelectedParquetFile(null);
  };

  const isSandboxTasks = parquetData?.type === 'sandbox_tasks';
  const tableColumns = parquetData?.columns || [];
  const tableData = parquetData?.rows || [];
  const totalRows = isSandboxTasks 
    ? parquetData?.totalTasks || 0 
    : parquetData?.totalFetched || 0;
  const tasks = parquetData?.tasks || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container max-w-7xl mx-auto px-6 py-8">
        {!selectedDataset ? (
          <>
            <div className="mb-8">
              <h2 className="text-3xl font-semibold mb-2" data-testid="text-page-title">
                Explore Datasets
              </h2>
              <p className="text-muted-foreground" data-testid="text-page-description">
                Browse parquet datasets from the ML Foundations Development organization on HuggingFace
              </p>
            </div>

            <div className="mb-6">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search ML Foundations Development datasets..."
              />
            </div>

            {searchQuery && (
              <p className="text-sm text-muted-foreground mb-4" data-testid="text-results-count">
                {filteredDatasets.length} dataset{filteredDatasets.length !== 1 ? "s" : ""} found
              </p>
            )}

            <div className="space-y-4">
              {filteredDatasets.length === 0 ? (
                <EmptyState type={searchQuery ? "no-data" : "search"} />
              ) : (
                filteredDatasets.map((dataset) => (
                  <DatasetCard
                    key={dataset.id}
                    name={dataset.name}
                    lastModified="Dataset"
                    downloads={0}
                    onClick={() => handleDatasetClick(dataset.id)}
                  />
                ))
              )}
            </div>
          </>
        ) : !selectedParquetFile ? (
          <>
            <div className="mb-6">
              <Button
                variant="ghost"
                onClick={handleBackToList}
                className="mb-4 -ml-4"
                data-testid="button-back"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to datasets
              </Button>
              <h2 className="text-3xl font-semibold mb-2" data-testid="text-dataset-title">
                {selectedDataset?.replace(/--/g, "/")}
              </h2>
              <p className="text-muted-foreground" data-testid="text-dataset-description">
                Select a parquet file to view its contents
              </p>
            </div>

            {parquetFilesLoading ? (
              <LoadingSkeleton type="list" count={3} />
            ) : parquetFiles.length === 0 ? (
              <EmptyState 
                type="no-data" 
                message="No parquet files found for this dataset" 
              />
            ) : (
              <div className="space-y-4">
                {parquetFiles.map((file, index) => (
                  <DatasetCard
                    key={index}
                    name={`${file.config} / ${file.split}`}
                    lastModified={file.filename || `file-${index}.parquet`}
                    downloads={file.size ? Math.floor(file.size / 1024) : 0}
                    onClick={() => handleParquetFileSelect(file)}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mb-6">
              <Button
                variant="ghost"
                onClick={handleBackToFiles}
                className="mb-4 -ml-4"
                data-testid="button-back-to-files"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to files
              </Button>
              <h2 className="text-3xl font-semibold mb-2" data-testid="text-file-title">
                {selectedDataset?.replace(/--/g, "/")} / {selectedParquetFile.config} / {selectedParquetFile.split}
              </h2>
              <p className="text-muted-foreground" data-testid="text-file-description">
                Viewing parquet file contents
              </p>
            </div>

            {parquetDataLoading ? (
              <LoadingSkeleton type="table" count={rowCount} />
            ) : (
              <>
                <div className="mb-4 flex justify-between items-center flex-wrap gap-4">
                  <p className="text-sm text-muted-foreground" data-testid="text-total-rows">
                    {isSandboxTasks ? `Showing ${totalRows} task${totalRows !== 1 ? 's' : ''}` : `Showing ${totalRows} rows`}
                  </p>
                  <RowCountSelector 
                    value={rowCount} 
                    onChange={setRowCount} 
                  />
                </div>

                {(isSandboxTasks ? tasks.length === 0 : tableData.length === 0) ? (
                  <EmptyState 
                    type="no-data" 
                    message={isSandboxTasks ? "No tasks found in this parquet file" : "No rows found in this parquet file"}
                  />
                ) : (
                  <DataTable 
                    columns={tableColumns} 
                    data={tableData}
                    type={isSandboxTasks ? 'sandbox_tasks' : 'tabular'}
                    tasks={tasks}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
