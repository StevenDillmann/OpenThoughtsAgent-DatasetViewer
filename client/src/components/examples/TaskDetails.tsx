import { TaskDetails } from "../TaskDetails";

export default function TaskDetailsExample() {
  const mockFiles = [
    {
      filename: "instruction.md",
      content: `# Task: Build REST API

## Description
Create a RESTful API for user management.

## Endpoints Required
- POST /api/users - Create user
- GET /api/users - List users
- GET /api/users/:id - Get user
- PUT /api/users/:id - Update user
- DELETE /api/users/:id - Delete user`,
      language: "markdown",
    },
    {
      filename: "Dockerfile",
      content: `FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "app.py"]`,
      language: "dockerfile",
    },
  ];

  const mockMetadata = {
    path: "tasks/build_rest_api",
    difficulty: "medium",
    language: "python",
    created_at: "2025-01-15T10:23:45Z",
    estimated_time: "2 hours",
  };

  return (
    <div className="p-8">
      <TaskDetails
        taskPath="tasks/build_rest_api"
        metadata={mockMetadata}
        files={mockFiles}
      />
    </div>
  );
}
