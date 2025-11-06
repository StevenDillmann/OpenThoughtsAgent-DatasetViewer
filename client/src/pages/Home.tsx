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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ArrowLeft, RefreshCw, AlertCircle, ExternalLink } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { ParquetFile } from "@shared/schema";

interface Dataset {
  id: string;
  name: string;
  lastModified?: string;
  downloads?: number;
}

interface DatasetsResponse {
  datasets: Dataset[];
  cacheAge: number;
  count: number;
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const [selectedParquetFile, setSelectedParquetFile] = useState<ParquetFile | null>(null);
  const [rowCount, setRowCount] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { 
    data: datasetsResponse, 
    isLoading: datasetsLoading,
    refetch: refetchDatasets 
  } = useQuery<DatasetsResponse>({
    queryKey: ["/api/datasets"],
  });

  const datasets = datasetsResponse?.datasets || [];

  const { data: parquetFiles = [], isLoading: parquetFilesLoading } = useQuery<ParquetFile[]>({
    queryKey: ["/api/datasets", selectedDataset, "parquet"],
    enabled: !!selectedDataset,
  });

  const { 
    data: parquetData, 
    isLoading: parquetDataLoading,
    isError: parquetDataError,
    error: parquetError,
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
      
      try {
        const response = await apiRequest(
          "POST",
          "/api/parquet/rows",
          { 
            url: selectedParquetFile.url,
            rowCount 
          }
        );
        return await response.json();
      } catch (err) {
        if (err instanceof Error) {
          const statusMatch = err.message.match(/^\d{3}: (.+)$/);
          if (statusMatch) {
            const jsonStr = statusMatch[1];
            try {
              const errorData = JSON.parse(jsonStr);
              const cleanMessage = errorData.message || errorData.error;
              if (cleanMessage) {
                throw new Error(cleanMessage);
              }
            } catch (parseError) {
            }
          }
        }
        throw err;
      }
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

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredDatasets.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedDatasets = filteredDatasets.slice(startIndex, endIndex);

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
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-semibold mb-2" data-testid="text-page-title">
                    Explore Datasets
                  </h2>
                  <p className="text-muted-foreground" data-testid="text-page-description">
                    Browse parquet datasets from ML Foundations Development and DC Agent organizations on HuggingFace
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetchDatasets()}
                  data-testid="button-refresh-datasets"
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </Button>
              </div>
              {datasetsResponse && (
                <p className="text-xs text-muted-foreground mt-2" data-testid="text-cache-info">
                  {datasetsResponse.count} datasets • Updated {Math.floor(datasetsResponse.cacheAge / 60)} minutes ago
                </p>
              )}
            </div>

            <div className="mb-6">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search datasets from ML Foundations and DC Agent..."
              />
            </div>

            {searchQuery && (
              <p className="text-sm text-muted-foreground mb-4" data-testid="text-results-count">
                {filteredDatasets.length} dataset{filteredDatasets.length !== 1 ? "s" : ""} found
              </p>
            )}

            {datasetsLoading ? (
              <LoadingSkeleton type="list" count={10} />
            ) : (
              <div className="space-y-4">
                {filteredDatasets.length === 0 ? (
                  <EmptyState type={searchQuery ? "no-data" : "search"} />
                ) : (
                  <>
                    {paginatedDatasets.map((dataset) => (
                      <DatasetCard
                        key={dataset.id}
                        name={dataset.name}
                        datasetId={dataset.id}
                        onClick={() => handleDatasetClick(dataset.id)}
                      />
                    ))}
                  
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between pt-4 border-t">
                        <p className="text-sm text-muted-foreground">
                          Page {currentPage} of {totalPages}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            data-testid="button-prev-page"
                          >
                            Previous
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            data-testid="button-next-page"
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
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
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <h2 className="text-3xl font-semibold mb-2" data-testid="text-dataset-title">
                    {selectedDataset?.replace(/--/g, "/")}
                  </h2>
                  <p className="text-muted-foreground" data-testid="text-dataset-description">
                    Select a parquet file to view its contents
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  data-testid="button-huggingface-header"
                >
                  <a
                    href={`https://huggingface.co/datasets/${selectedDataset?.replace(/--/g, "/")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View dataset on HuggingFace"
                    className="flex items-center gap-2"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View on HuggingFace
                  </a>
                </Button>
              </div>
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
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <h2 className="text-3xl font-semibold mb-2" data-testid="text-file-title">
                    {selectedDataset?.replace(/--/g, "/")} / {selectedParquetFile.config} / {selectedParquetFile.split}
                  </h2>
                  <p className="text-muted-foreground" data-testid="text-file-description">
                    Viewing parquet file contents
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  data-testid="button-huggingface-header"
                >
                  <a
                    href={`https://huggingface.co/datasets/${selectedDataset?.replace(/--/g, "/")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View dataset on HuggingFace"
                    className="flex items-center gap-2"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View on HuggingFace
                  </a>
                </Button>
              </div>
            </div>

            {parquetDataLoading ? (
              <LoadingSkeleton type="table" count={rowCount} />
            ) : parquetDataError ? (
              <Alert variant="destructive" data-testid="alert-parquet-error">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription className="mt-2">
                  <p className="mb-3">
                    {parquetError instanceof Error ? parquetError.message : "An unknown error occurred"}
                  </p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => refetchParquetData()}
                    data-testid="button-retry-parse"
                  >
                    Try Again
                  </Button>
                </AlertDescription>
              </Alert>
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
