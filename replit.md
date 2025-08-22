# Overview

This is an email validation web application built by AG KOODANGA that provides comprehensive email verification services with additional web scraping capabilities. The application allows users to validate email addresses through multiple input methods (manual entry, file upload, clipboard paste, and web search), process them through external validation APIs, and export results as CSV files. It features a modern React frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side application is built with React 18 and TypeScript, utilizing a component-based architecture with the following key design decisions:

- **UI Framework**: Uses shadcn/ui component library built on Radix UI primitives for consistent, accessible components
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
The server follows a RESTful API design pattern with Express.js:

- **Runtime**: Node.js with TypeScript and ES modules
- **Framework**: Express.js with middleware for JSON parsing, logging, and error handling
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations
- **File Handling**: Multer for CSV/TXT file uploads with streaming CSV parsing
- **Session Management**: Express sessions with PostgreSQL store via connect-pg-simple

## Data Storage Design
Database schema designed for email validation workflow:

- **Projects Table**: Stores validation projects with metadata (name, type, creation date, results summary)
- **Validation Results Table**: Individual email validation records linked to projects
- **API Keys Table**: Encrypted storage for external service API keys
- **Schema Validation**: Drizzle-Zod integration for runtime type safety

## Authentication and API Integration
- **External API**: Integrates with RapidAPI's Validect Email Verification service
- **API Key Management**: Secure storage and retrieval of user API credentials
- **Rate Limiting**: Handled through external service quotas and progress tracking

## Real-time Features
- **Progress Tracking**: Live updates during email validation processing
- **File Processing**: Streaming CSV/TXT file parsing for large datasets
- **Error Handling**: Comprehensive error boundaries and user feedback

## Development Environment
- **Hot Reload**: Vite HMR for frontend development
- **Type Safety**: Full TypeScript coverage across frontend, backend, and shared schemas
- **Code Quality**: ESLint and TypeScript strict mode for code consistency
- **Path Aliases**: Organized imports with @ aliases for components and utilities

# External Dependencies

## Core Technologies
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Validation API**: RapidAPI Validect Email Verification service
- **UI Components**: Radix UI primitives via shadcn/ui
- **Styling**: Tailwind CSS framework

## Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Replit Integration**: Custom vite plugins for Replit environment
- **Font Loading**: Google Fonts (Inter, Architects Daughter, DM Sans, Fira Code, Geist Mono)
- **Icons**: Font Awesome 6.4.0 for UI icons

## File Processing
- **CSV Parsing**: csv-parser for streaming file processing
- **File Uploads**: Multer for handling multipart form data
- **Date Handling**: date-fns for date formatting and manipulation

## State Management
- **Server State**: TanStack React Query for API data caching
- **Form State**: React Hook Form for form management
- **UI State**: React hooks for local component state