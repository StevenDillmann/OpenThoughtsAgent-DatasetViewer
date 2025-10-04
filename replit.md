# HuggingFace Dataset Viewer

## Overview

A web-based data exploration tool for viewing and analyzing Parquet datasets from HuggingFace's mlfoundations-dev organization. The application provides an intuitive interface to browse datasets, explore their structure, and visualize both tabular data and sandbox task archives. Features include automatic detection of parquet format types, extraction of compressed task archives, and collapsible file viewers for exploring task contents.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript using Vite as the build tool

**UI Design System**: 
- shadcn/ui components with Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Design philosophy follows modern data tool aesthetics (inspired by Linear, GitHub, Vercel)
- Dark mode primary with light mode secondary support
- Custom color palette optimized for data visualization and reduced eye strain

**State Management**:
- TanStack Query (React Query) for server state and caching
- Local React state for UI interactions
- No global state management library (relies on React Query's built-in caching)

**Routing**: 
- Wouter for lightweight client-side routing
- Simple route structure (Home page as primary view)

**Key UI Components**:
- DataTable: Supports both tabular data and sandbox tasks display
  - Tabular mode: Standard table with columns and rows
  - Sandbox tasks mode: Collapsible task cards with file viewers
- DatasetCard: Dataset listing with metadata (downloads, last modified)
- FileViewer: Embedded file content display within task cards
- TaskCard: Collapsible card showing task path and extracted files
- SearchInput: Dataset filtering interface
- RowCountSelector: Configurable data pagination (5, 10, 25, 50, 100)

### Backend Architecture

**Runtime**: Node.js with Express.js server

**API Design**:
- RESTful endpoints under `/api` prefix
- Dataset listing: `GET /api/datasets` (serves from cache with metadata)
- Dataset refresh: `POST /api/datasets/refresh` (force cache update)
- Parquet file discovery: `GET /api/datasets/:datasetId/parquet`
- Row fetching from Parquet files: `POST /api/parquet/rows`
  - Supports both tabular data and sandbox task archives
  - Returns type-aware response: `'tabular'` or `'sandbox_tasks'`

**Data Processing**:
- Apache Arrow library for efficient Parquet file parsing
- Python-based sandbox task converter for tar.gz archives
- Automatic detection of parquet format (tabular vs. sandbox tasks)
- Direct integration with HuggingFace API for dataset metadata
- Binary data handling with security limits (max file size: 10MB, max files per task: 100)

**Dataset Caching** (server/datasetCache.ts):
- In-memory cache with 30-minute TTL
- Fetches all datasets from HuggingFace on startup using Link header pagination
- Automatic background refresh every 30 minutes
- Handles race conditions by awaiting initialization before serving requests
- Manual refresh capability via API endpoint

**Development Setup**:
- Vite dev server with HMR in development
- Custom middleware for request logging and error handling
- Static file serving in production

### Data Storage Solutions

**Database**: PostgreSQL with Drizzle ORM
- Schema defined in `shared/schema.ts`
- User authentication table structure
- Neon serverless PostgreSQL driver for connection pooling

**Session Storage**: 
- Memory-based storage implementation (`MemStorage` class)
- User management with in-memory store (development/demo purposes)
- Designed for easy migration to persistent storage

**Data Format**:
- Apache Parquet as primary data format
- Support for sandbox task archives (tar.gz in task_binary column)
  - Automatic extraction of task files from compressed archives
  - Text file content displayed inline with syntax highlighting
  - Binary files noted with size information
- JSON for API responses

### Authentication & Authorization

**Current Implementation**:
- User schema with username/password fields
- UUID-based user identification
- Drizzle-Zod for schema validation
- Session management structure in place (not actively used in current routes)

**Security Considerations**:
- Password storage in schema (implementation requires hashing)
- CORS and credential handling configured
- Input validation via Zod schemas

## External Dependencies

### Third-Party APIs

**HuggingFace API**:
- Base URL: `https://huggingface.co/api`
- Dataset listing endpoint with organization filter (`mlfoundations-dev`)
- Full dataset metadata retrieval
- Parquet file URLs from dataset repositories

### Key Libraries

**Data Processing**:
- `apache-arrow@^21.0.0`: Parquet file parsing and columnar data handling
- `parquetjs`: Parquet reader utilities (type declarations only)
- `pyarrow`: Python library for advanced parquet processing and tar extraction

**UI Framework**:
- `@radix-ui/*`: Headless UI component primitives (20+ components)
- `tailwindcss`: Utility-first CSS framework
- `class-variance-authority`: Component variant management
- `cmdk`: Command menu interface

**Backend**:
- `express`: Web server framework
- `drizzle-orm@^0.39.1`: Type-safe ORM
- `@neondatabase/serverless`: PostgreSQL driver
- `connect-pg-simple`: PostgreSQL session store

**Development Tools**:
- `vite`: Build tool and dev server
- `@replit/vite-plugin-*`: Replit-specific development plugins
- `tsx`: TypeScript execution for server
- `esbuild`: Production bundling

### Database

**PostgreSQL** (via Neon serverless):
- Connection via `DATABASE_URL` environment variable
- Schema migrations in `./migrations` directory
- Drizzle Kit for schema management and migrations

### Python Environment

**Python 3.11** with pyarrow:
- `server/parquet_converter.py`: Sandbox task extraction script
- Converts parquet files with `task_binary` column to structured JSON
- Extracts and parses tar.gz archives containing task files
- Security features: file size limits, file count limits, path sanitization

### Font Resources

**Google Fonts CDN**:
- Inter: Primary UI font (weights 400-700)
- JetBrains Mono: Monospace font for code/data display

## Recent Changes (October 4, 2025)

### Dynamic Dataset Updates (Latest)
- **Automatic refresh system**: Datasets now update automatically when new datasets are added to mlfoundations-dev
- **Backend caching**: Implemented DatasetCache class (server/datasetCache.ts) with:
  - Full dataset fetch on startup using HuggingFace API Link header pagination
  - In-memory caching with 30-minute TTL
  - Automatic background refresh every 30 minutes
  - Race condition protection: waits for initialization before serving requests
  - Currently caching 5,274 datasets
- **API updates**: 
  - GET /api/datasets now serves from cache with metadata (age, count)
  - POST /api/datasets/refresh for manual cache refresh
- **Frontend enhancements**:
  - Real-time dataset fetching using React Query (replaced static list)
  - Cache age display showing time since last update
  - Manual refresh button for instant updates
  - Loading states during initial fetch

### Sandbox Tasks Support
- Implemented Python-based parquet converter for sandbox task archives
- Added automatic detection of parquet format (tabular vs. sandbox tasks)
- Created collapsible task card UI with embedded file viewers
- Enhanced DataTable component to support both data types
- Added security limits for tar extraction (10MB per file, 100 files per task)
- Improved error handling and logging for parquet conversion pipeline

### Pagination and UI Updates
- Implemented pagination showing 10 datasets per page (528 pages total)
- Previous/Next navigation buttons with page indicator
- Simplified dataset cards to show only dataset name
- Pagination resets to page 1 when search query changes