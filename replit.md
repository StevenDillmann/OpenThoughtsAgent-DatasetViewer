# DC Agent Dataset Viewer

## Overview

A web-based data exploration tool for viewing and analyzing Parquet datasets from ML Foundations Development and DC Agent organizations on HuggingFace. The application provides an intuitive interface to browse datasets, explore their structure, and visualize both tabular data and sandbox task archives. Features include automatic detection of parquet format types, extraction of compressed task archives, collapsible file viewers for exploring task contents, and direct links to datasets on HuggingFace.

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
- Dataset listing endpoint with organization filters (`mlfoundations-dev`, `DCAgent`)
- Full dataset metadata retrieval
- Parquet file URLs from dataset repositories
- Multi-organization support: fetches datasets from multiple organizations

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

### Multi-Organization Support (November 6, 2025)
- **Multiple organizations**: Now fetches datasets from both `mlfoundations-dev` and `DCAgent` organizations
- **Dataset counts**:
  - mlfoundations-dev: 5,323 datasets
  - DCAgent: 321 datasets
  - Total: 5,644 datasets from both organizations
- **Error handling**: If one organization fails, continues fetching from others
- **Logging**: Per-organization and aggregate dataset counts in server logs

### Dynamic Dataset Updates
- **Automatic refresh system**: Datasets now update automatically when new datasets are added to tracked organizations
- **Backend caching**: Implemented DatasetCache class (server/datasetCache.ts) with:
  - Full dataset fetch on startup using HuggingFace API Link header pagination
  - In-memory caching with 30-minute TTL
  - Automatic background refresh every 30 minutes
  - Race condition protection: waits for initialization before serving requests
  - Multi-organization support: fetches from all configured organizations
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
- Implemented pagination showing 10 datasets per page (565 pages total with both organizations)
- Previous/Next navigation buttons with page indicator
- Simplified dataset cards to show only dataset name
- Pagination resets to page 1 when search query changes

### HuggingFace Links
- Added "View on HuggingFace" links on all pages:
  - Dataset list: Icon button on each card
  - Dataset details: Full button in header
  - Parquet viewer: Full button in header
- Links open in new tab with proper security (rel="noopener noreferrer")
- Accessible with aria-labels for screen readers

### Branding Updates (November 6, 2025)
- **Primary title**: Changed to "DC Agent Dataset Viewer"
- **Organization links**: Added both ML Foundations and DC Agent HuggingFace links in header
  - ML Foundations: https://huggingface.co/mlfoundations-dev
  - DC Agent: https://huggingface.co/DCAgent
- **Search placeholder**: "Search datasets from ML Foundations and DC Agent..."
- **Page descriptions**: Updated to reference both organizations consistently
- **Meta description**: Mentions both ML Foundations Development and DC Agent organizations

### Dynamic Cell Truncation Detection (November 7, 2025)
- **Intelligent overflow detection**: Replaced character-count heuristics with DOM-based measurement using ResizeObserver
- **Implementation details**:
  - TruncatedCell component uses callback ref pattern to maintain stable element observation across DOM changes
  - ResizeObserver monitors actual scrollWidth vs clientWidth to detect visual truncation
  - Window resize listener ensures responsive truncation detection
  - Works with all content types: ASCII, CJK characters, wide glyphs, and formatted data
- **Dynamic responsiveness**:
  - Detects truncation changes from sidebar toggles
  - Responds to viewport resizes and responsive breakpoints
  - Accounts for font loading completion
  - Updates clickability state automatically when layout changes
- **User experience**:
  - Only visually truncated cells become clickable
  - No false positives (non-truncated cells remain non-interactive)
  - No false negatives (all truncated cells accessible)
  - Clickable cells show hover/active elevation for visual feedback
- **Technical approach**:
  - Callback ref re-attaches observer when element re-mounts (e.g., transitioning from div to button)
  - Separate useEffect manages window resize listener with proper cleanup
  - Dual ref system: observerRef tracks ResizeObserver instance, elementRef tracks current element
  - Prevents memory leaks through proper cleanup in both callback ref and useEffect