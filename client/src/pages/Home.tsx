import { useState } from "react";
import { Header } from "@/components/Header";
import { SearchInput } from "@/components/SearchInput";
import { DatasetCard } from "@/components/DatasetCard";
import { DataTable } from "@/components/DataTable";
import { TaskDetails } from "@/components/TaskDetails";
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

// TODO: remove mock functionality - Mock parquet data with task details
const MOCK_PARQUET_DATA = [
  {
    path: "tasks/implement_websocket_chat",
    task_binary: "[compressed_tar_bytes]",
    difficulty: "medium",
    language: "python",
    created_at: "2025-01-15T10:23:45Z",
    files: [
      {
        filename: "instruction.md",
        content: `# Task: Implement WebSocket Chat

## Objective
Create a real-time chat application using WebSockets that supports multiple concurrent users.

## Requirements
- Support multiple concurrent users (up to 100 connections)
- Display online/offline status for each user
- Message history persistence using Redis
- Real-time typing indicators
- Message delivery confirmations

## Technical Stack
- Backend: Node.js with Socket.IO
- Storage: Redis for message persistence
- Authentication: JWT tokens

## Deliverables
1. Working Socket.IO server
2. Client connection handler
3. Message broadcast system
4. Redis integration for history`,
        language: "markdown",
      },
      {
        filename: "Dockerfile",
        content: `FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]`,
        language: "dockerfile",
      },
    ],
  },
  {
    path: "tasks/optimize_database_queries",
    task_binary: "[compressed_tar_bytes]",
    difficulty: "hard",
    language: "sql",
    created_at: "2025-01-16T14:12:30Z",
    files: [
      {
        filename: "instruction.md",
        content: `# Task: Optimize Database Queries

## Problem Statement
The current database queries are causing performance bottlenecks with response times exceeding 5 seconds for reports.

## Analysis Required
- Identify N+1 query patterns
- Review index usage
- Analyze query execution plans
- Check for missing foreign key indexes

## Optimization Goals
- Reduce query time to under 500ms
- Minimize database round trips
- Implement proper indexing strategy

## Constraints
- Cannot change database schema significantly
- Must maintain backward compatibility`,
        language: "markdown",
      },
    ],
  },
  {
    path: "tasks/build_rest_api",
    task_binary: "[compressed_tar_bytes]",
    difficulty: "easy",
    language: "javascript",
    created_at: "2025-01-17T09:05:12Z",
    files: [
      {
        filename: "instruction.md",
        content: `# Task: Build REST API

## Description
Create a RESTful API for user management with full CRUD operations.

## Endpoints Required
- POST /api/users - Create new user
- GET /api/users - List all users (with pagination)
- GET /api/users/:id - Get specific user
- PUT /api/users/:id - Update user
- DELETE /api/users/:id - Delete user

## Validation
- Email must be unique and valid format
- Password minimum 8 characters
- Username 3-20 alphanumeric characters

## Response Format
All responses should use consistent JSON structure with proper HTTP status codes.`,
        language: "markdown",
      },
      {
        filename: "Dockerfile",
        content: `FROM node:20-alpine

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8080

CMD ["npm", "start"]`,
        language: "dockerfile",
      },
    ],
  },
  {
    path: "tasks/implement_auth_system",
    task_binary: "[compressed_tar_bytes]",
    difficulty: "medium",
    language: "typescript",
    created_at: "2025-01-18T16:45:00Z",
    files: [
      {
        filename: "instruction.md",
        content: `# Task: Implement Authentication System

## Overview
Build a secure authentication system with JWT tokens and refresh token rotation.

## Features
1. User registration with email verification
2. Login with JWT access tokens (15min expiry)
3. Refresh token mechanism (7 day expiry)
4. Password reset flow
5. Rate limiting on auth endpoints

## Security Requirements
- Passwords hashed with bcrypt (cost factor 12)
- Tokens signed with RS256
- CSRF protection
- Secure session management`,
        language: "markdown",
      },
    ],
  },
  {
    path: "tasks/create_data_visualization",
    task_binary: "[compressed_tar_bytes]",
    difficulty: "medium",
    language: "python",
    created_at: "2025-01-19T11:30:22Z",
    files: [
      {
        filename: "instruction.md",
        content: `# Task: Create Data Visualization Dashboard

## Objective
Build an interactive dashboard to visualize sales data with multiple chart types.

## Required Visualizations
1. Line chart: Sales trends over time
2. Bar chart: Top products by revenue
3. Pie chart: Revenue by category
4. Geographic heat map: Sales by region

## Tech Stack
- Python with Plotly/Dash
- Pandas for data processing
- PostgreSQL as data source

## Features
- Interactive filters (date range, category)
- Export charts as PNG
- Real-time data updates`,
        language: "markdown",
      },
      {
        filename: "Dockerfile",
        content: `FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8050

CMD ["python", "app.py"]`,
        language: "dockerfile",
      },
    ],
  },
];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<number | null>(null);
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
      setSelectedTask(null);
      setIsLoading(false);
    }, 800);
  };

  const handleBackToList = () => {
    console.log("Returning to dataset list");
    setSelectedDataset(null);
    setSelectedTask(null);
  };

  const handleBackToTable = () => {
    console.log("Returning to table view");
    setSelectedTask(null);
  };

  const handleRowClick = (rowIndex: number) => {
    console.log("Task row clicked:", rowIndex);
    setSelectedTask(rowIndex);
  };

  // TODO: remove mock functionality - Get visible data based on row count
  const visibleData = MOCK_PARQUET_DATA.slice(0, rowCount);
  const tableColumns = ["path", "difficulty", "language", "created_at"];
  const tableData = visibleData.map((item) => ({
    path: item.path,
    difficulty: item.difficulty,
    language: item.language,
    created_at: item.created_at,
  }));

  const selectedTaskData = selectedTask !== null ? visibleData[selectedTask] : null;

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
                placeholder="Search ML Foundations datasets..."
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
        ) : selectedTask === null ? (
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
                Click on a row to view task details and extracted files
              </p>
            </div>

            {isLoading ? (
              <LoadingSkeleton type="table" count={rowCount} />
            ) : (
              <>
                <div className="mb-4 flex justify-between items-center flex-wrap gap-4">
                  <p className="text-sm text-muted-foreground" data-testid="text-total-rows">
                    Showing {visibleData.length} of {MOCK_PARQUET_DATA.length} rows
                  </p>
                  <RowCountSelector 
                    value={rowCount} 
                    onChange={(val) => {
                      console.log("Row count changed to:", val);
                      setRowCount(val);
                    }} 
                  />
                </div>

                <div
                  className="cursor-pointer"
                  onClick={(e) => {
                    const target = e.target as HTMLElement;
                    const row = target.closest("[data-testid^='row-']");
                    if (row) {
                      const rowIndex = parseInt(
                        row.getAttribute("data-testid")?.split("-")[1] || "0"
                      );
                      handleRowClick(rowIndex);
                    }
                  }}
                >
                  <DataTable columns={tableColumns} data={tableData} />
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className="mb-6">
              <Button
                variant="ghost"
                onClick={handleBackToTable}
                className="mb-4 -ml-4"
                data-testid="button-back-to-table"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to table
              </Button>
            </div>

            {selectedTaskData && (
              <TaskDetails
                taskPath={selectedTaskData.path}
                metadata={{
                  path: selectedTaskData.path,
                  difficulty: selectedTaskData.difficulty,
                  language: selectedTaskData.language,
                  created_at: selectedTaskData.created_at,
                }}
                files={selectedTaskData.files}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
