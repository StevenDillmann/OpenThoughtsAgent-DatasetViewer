import { FileViewer } from "../FileViewer";

export default function FileViewerExample() {
  const mockFiles = [
    {
      filename: "instruction.md",
      content: `# Task: Implement WebSocket Chat

## Objective
Create a real-time chat application using WebSockets.

## Requirements
- Support multiple concurrent users
- Display online/offline status
- Message history persistence
- Typing indicators

## Constraints
- Use Node.js with Socket.IO
- Store messages in Redis
- Maximum 100 concurrent connections`,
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
  ];

  return (
    <div className="p-8 max-w-4xl">
      <FileViewer files={mockFiles} />
    </div>
  );
}
