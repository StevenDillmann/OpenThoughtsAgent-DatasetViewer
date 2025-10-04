import { useState } from "react";
import { Header } from "@/components/Header";
import { SearchInput } from "@/components/SearchInput";
import { DatasetCard } from "@/components/DatasetCard";
import { DataTable } from "@/components/DataTable";
import { RowCountSelector } from "@/components/RowCountSelector";
import { EmptyState } from "@/components/EmptyState";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

// TODO: remove mock functionality - Mock data for prototype
const MOCK_DATASETS = [
  {
    id: "swesmith-sandboxes",
    name: "swesmith-sandboxes",
    lastModified: "32 minutes ago",
    downloads: 15234,
  },
  {
    id: "tulu-3-sft-personas-algebra-sandboxes",
    name: "tulu-3-sft-personas-algebra-sandboxes",
    lastModified: "1 hour ago",
    downloads: 9950,
  },
  {
    id: "stackexchange-codereview-sandboxes",
    name: "stackexchange-codereview-sandboxes",
    lastModified: "3 hours ago",
    downloads: 8510,
  },
  {
    id: "glaive-code-assistant-sandboxes",
    name: "glaive-code-assistant-sandboxes",
    lastModified: "5 hours ago",
    downloads: 10200,
  },
  {
    id: "all-puzzles-sandboxes",
    name: "all-puzzles-sandboxes",
    lastModified: "1 day ago",
    downloads: 10000,
  },
];

// TODO: remove mock functionality - Mock parquet data
const MOCK_PARQUET_DATA = [
  {
    path: "tasks/implement_websocket_chat",
    task_binary: "gzip_compressed_tar_archive_bytes",
    difficulty: "medium",
    language: "python",
    created_at: "2025-01-15T10:23:45Z",
  },
  {
    path: "tasks/optimize_database_queries",
    task_binary: "gzip_compressed_tar_archive_bytes",
    difficulty: "hard",
    language: "sql",
    created_at: "2025-01-16T14:12:30Z",
  },
  {
    path: "tasks/build_rest_api",
    task_binary: "gzip_compressed_tar_archive_bytes",
    difficulty: "easy",
    language: "javascript",
    created_at: "2025-01-17T09:05:12Z",
  },
  {
    path: "tasks/implement_auth_system",
    task_binary: "gzip_compressed_tar_archive_bytes",
    difficulty: "medium",
    language: "typescript",
    created_at: "2025-01-18T16:45:00Z",
  },
  {
    path: "tasks/create_data_visualization",
    task_binary: "gzip_compressed_tar_archive_bytes",
    difficulty: "medium",
    language: "python",
    created_at: "2025-01-19T11:30:22Z",
  },
  {
    path: "tasks/setup_ci_cd_pipeline",
    task_binary: "gzip_compressed_tar_archive_bytes",
    difficulty: "hard",
    language: "yaml",
    created_at: "2025-01-20T08:15:45Z",
  },
  {
    path: "tasks/implement_caching_layer",
    task_binary: "gzip_compressed_tar_archive_bytes",
    difficulty: "medium",
    language: "redis",
    created_at: "2025-01-21T13:20:10Z",
  },
  {
    path: "tasks/build_email_service",
    task_binary: "gzip_compressed_tar_archive_bytes",
    difficulty: "easy",
    language: "python",
    created_at: "2025-01-22T10:00:00Z",
  },
];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const [rowCount, setRowCount] = useState(5);
  const [isLoading, setIsLoading] = useState(false);

  // TODO: remove mock functionality - Filter datasets based on search
  const filteredDatasets = MOCK_DATASETS.filter((dataset) =>
    dataset.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDatasetClick = (datasetId: string) => {
    console.log("Dataset selected:", datasetId);
    // TODO: remove mock functionality - Simulate loading
    setIsLoading(true);
    setTimeout(() => {
      setSelectedDataset(datasetId);
      setIsLoading(false);
    }, 800);
  };

  const handleBackToList = () => {
    console.log("Returning to dataset list");
    setSelectedDataset(null);
  };

  // TODO: remove mock functionality - Get visible data based on row count
  const visibleData = MOCK_PARQUET_DATA.slice(0, rowCount);
  const columns = Object.keys(MOCK_PARQUET_DATA[0] || {});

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
                Search and visualize parquet datasets from the mlfoundations-dev organization
              </p>
            </div>

            <div className="mb-6">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search datasets from mlfoundations-dev..."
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
                    lastModified={dataset.lastModified}
                    downloads={dataset.downloads}
                    onClick={() => handleDatasetClick(dataset.id)}
                  />
                ))
              )}
            </div>
          </>
        ) : (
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
                {selectedDataset}
              </h2>
              <p className="text-muted-foreground" data-testid="text-dataset-description">
                Viewing parquet data from this dataset
              </p>
            </div>

            {isLoading ? (
              <LoadingSkeleton type="table" count={rowCount} />
            ) : (
              <>
                <div className="mb-4 flex justify-between items-center">
                  <p className="text-sm text-muted-foreground" data-testid="text-total-rows">
                    Showing {visibleData.length} of {MOCK_PARQUET_DATA.length} rows
                  </p>
                  <RowCountSelector value={rowCount} onChange={setRowCount} />
                </div>

                <DataTable columns={columns} data={visibleData} />
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
