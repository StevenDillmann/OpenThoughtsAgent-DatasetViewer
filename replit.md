# HuggingFace Dataset Viewer

## Overview

A web-based data exploration tool for viewing and analyzing Parquet datasets from HuggingFace's mlfoundations-dev organization. The application provides an intuitive interface to browse datasets, explore their structure, and visualize tabular data with support for Apache Arrow/Parquet format processing.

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
- DataTable: Tabular data display with Apache Arrow support
- DatasetCard: Dataset listing with metadata (downloads, last modified)
- FileViewer: File content display with syntax highlighting hints
- TaskDetails: Multi-tab view for task metadata and files
- SearchInput: Dataset filtering interface
- RowCountSelector: Configurable data pagination

### Backend Architecture

**Runtime**: Node.js with Express.js server

**API Design**:
- RESTful endpoints under `/api` prefix
- Dataset listing: `GET /api/datasets`
- Parquet file discovery: `GET /api/datasets/:datasetId/parquet`
- Row fetching from Parquet files (implementation in progress)

**Data Processing**:
- Apache Arrow library for efficient Parquet file parsing
- Direct integration with HuggingFace API for dataset metadata
- Binary data handling for Parquet format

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
- Support for binary task archives (tar.gz)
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

### Font Resources

**Google Fonts CDN**:
- Inter: Primary UI font (weights 400-700)
- JetBrains Mono: Monospace font for code/data display