# VTU Campus Permission Portal

## Overview

A campus permission management system for VTU (Visvesvaraya Technological University) that handles gatepass and outpass requests for students. The system supports three user roles: students who submit requests, faculty who approve gatepasses, and wardens who provide final approval for all passes. Requests flow through a multi-stage approval workflow with separate tracking for boys and girls hostels.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Zustand for auth state with persistence, TanStack Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for transitions
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Framework**: Express.js running on Node.js
- **API Design**: REST endpoints defined in `shared/routes.ts` with Zod schemas for validation
- **File Uploads**: Multer for handling photo uploads, stored in `/uploads` directory
- **Pattern**: Storage interface pattern (`IStorage`) for database abstraction

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` - defines the `requests` table
- **Migrations**: Drizzle Kit for schema push (`db:push` command)
- **Validation**: drizzle-zod for automatic schema-to-Zod conversion

### Authentication
- **Type**: Simple passcode-based authentication (prototype/demo level)
- **Storage**: Client-side with Zustand persist middleware
- **Roles**: student, faculty, warden - each with hardcoded passcodes
- **Route Protection**: Client-side protected route wrapper component

### Request Workflow
- Students submit gatepass (needs faculty + warden approval) or outpass (needs warden only)
- Requests are gender-segregated (boys/girls hostel)
- Two-stage approval: `facultyStatus` and `wardenStatus` fields
- Overall `status` derived from individual approvals

### Project Structure
```
client/           # React frontend
  src/
    components/   # Reusable UI components
    pages/        # Route page components
    hooks/        # Custom React hooks
    lib/          # Utilities and query client
server/           # Express backend
  index.ts        # Server entry point
  routes.ts       # API route handlers
  storage.ts      # Database operations
  db.ts           # Database connection
shared/           # Shared between client/server
  schema.ts       # Drizzle schema definitions
  routes.ts       # API route definitions with Zod
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database via `DATABASE_URL` environment variable
- **Connection**: pg Pool with Drizzle ORM wrapper

### UI Components
- **shadcn/ui**: Full component library including dialogs, forms, cards, tabs
- **Radix UI**: Underlying primitives for accessible components
- **Lucide React**: Icon library

### Key NPM Packages
- `@tanstack/react-query`: Server state management
- `drizzle-orm` + `drizzle-zod`: Database ORM and validation
- `express` + `express-session`: Web server framework
- `connect-pg-simple`: PostgreSQL session store
- `multer`: File upload handling
- `zod`: Runtime type validation
- `date-fns`: Date formatting utilities