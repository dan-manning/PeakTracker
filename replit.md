# Peak Tracker - New Hampshire Mountain Hiking App

## Overview

Peak Tracker is a web-based application designed to help hikers track their mountain climbing adventures in New Hampshire. The app provides an interactive topographical map interface where users can select peaks, log hiking details, and monitor their progress toward various hiking goals like the NH 4000-footers or AMC Grid completion. Built with a modern React frontend and Express backend, the application features mobile-first design principles and focuses on providing a simple, lightweight user experience for outdoor enthusiasts.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using **React 18** with TypeScript, leveraging modern development patterns and tools:

- **Component Library**: Utilizes shadcn/ui components built on Radix UI primitives for consistent, accessible UI elements
- **Styling**: TailwindCSS for utility-first styling with custom color variables for forest/mountain theming
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Map Integration**: Leaflet.js loaded via CDN for interactive topographical mapping
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
The backend follows a RESTful API design using Express.js:

- **Runtime**: Node.js with ES modules
- **Framework**: Express.js with TypeScript for type safety
- **Data Layer**: In-memory storage implementation (MemStorage class) that can be easily swapped for database persistence
- **File Uploads**: Multer middleware for handling photo uploads with validation
- **API Structure**: Resource-based endpoints for peaks and hikes with proper HTTP status codes

### Data Storage Solutions
Currently implements an in-memory storage pattern with a clean interface (IStorage) that abstracts data operations:

- **Storage Interface**: Defines contracts for peak and hike operations
- **Memory Implementation**: MemStorage class provides temporary data persistence during development
- **Database Ready**: Drizzle ORM configuration prepared for PostgreSQL integration
- **Schema Definition**: Shared TypeScript schemas using Drizzle and Zod for data validation

### Development and Build Process
- **Development Server**: Vite dev server with Express API proxy
- **Production Build**: Vite builds frontend assets, esbuild bundles backend
- **Type Checking**: Shared TypeScript configuration across frontend, backend, and shared modules
- **Hot Reloading**: Development environment supports hot module replacement

### Mobile-First Design
The application prioritizes mobile experience with:
- **Responsive Design**: TailwindCSS breakpoints ensure proper display across devices
- **Touch-Friendly Interface**: Large touch targets and swipe-friendly interactions
- **Progressive Enhancement**: Base functionality works without JavaScript

## External Dependencies

### Development and Build Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Type safety across the entire application
- **esbuild**: Backend bundling for production
- **TailwindCSS**: Utility-first CSS framework
- **PostCSS**: CSS processing with autoprefixer

### Frontend Libraries
- **React**: Core UI library with hooks and modern patterns
- **Radix UI**: Headless component primitives for accessibility
- **shadcn/ui**: Pre-built component library
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form handling with validation
- **Zod**: Runtime type validation and schema definition
- **Wouter**: Lightweight routing library
- **Leaflet**: Interactive mapping library (loaded via CDN)

### Backend Libraries
- **Express**: Web framework for Node.js
- **Drizzle ORM**: Type-safe database toolkit
- **Multer**: File upload handling middleware
- **connect-pg-simple**: PostgreSQL session store (for future session management)

### Database and Storage
- **Neon Database**: Serverless PostgreSQL provider (@neondatabase/serverless)
- **Drizzle Kit**: Database migration and schema management tool

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **class-variance-authority**: Conditional CSS class utilities
- **clsx**: Conditional className utility
- **nanoid**: Unique ID generation

### Replit Integration
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Development tooling for Replit environment