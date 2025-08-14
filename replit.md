# FeatureFlag Pro - A/B Testing Platform

## Overview

FeatureFlag Pro is a comprehensive feature flag A/B testing platform built with a microservices architecture. The system enables real-time feature management with user segmentation capabilities, analytics dashboard, and WebSocket-powered live updates. The platform provides both a web interface for managing feature flags and a RESTful API for integration with client applications.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**2025-01-14**: Fixed TypeScript errors and prepared project for GitHub
- Fixed type compatibility issues in storage layer
- Created comprehensive README with architecture documentation
- Added .gitignore and LICENSE files
- Updated documentation to clarify Node.js/Express implementation (not Spring Boot)

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with Tailwind CSS for styling using the shadcn/ui design system
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for client-side routing
- **Real-time Communication**: WebSocket client for live updates from the server
- **Form Handling**: React Hook Form with Zod validation
- **Design Pattern**: Component-based architecture with reusable UI components

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **Architecture Pattern**: Microservices-oriented with clear separation of concerns
- **API Design**: RESTful API with WebSocket support for real-time features
- **Data Storage**: In-memory storage with interface abstraction for future database integration
- **Real-time Updates**: WebSocket server using the 'ws' library for broadcasting changes
- **Validation**: Zod schemas for runtime type checking and validation
- **Session Management**: Express sessions with PostgreSQL session store configuration

### Database Schema Design
- **ORM**: Drizzle ORM with PostgreSQL support
- **Tables**: 
  - Feature flags with environment support (development, staging, production)
  - User segments with JSON-based criteria for geographic and user type targeting
  - Flag activities for audit logging
  - Analytics for performance tracking
- **Schema Validation**: Drizzle-Zod integration for type-safe database operations

### Real-time Communication
- **WebSocket Integration**: Bidirectional communication for instant updates
- **Heartbeat Mechanism**: Connection health monitoring with ping/pong
- **Broadcast System**: Server-side event broadcasting to all connected clients
- **Connection Management**: Automatic reconnection with exponential backoff

### User Segmentation System
- **Criteria-based Targeting**: Geographic regions, user types, and percentage-based rollouts
- **JSON Configuration**: Flexible criteria storage using JSONB for complex targeting rules
- **Real-time Updates**: Immediate propagation of segmentation changes

## External Dependencies

### Database
- **Neon Database**: Serverless PostgreSQL database (@neondatabase/serverless)
- **Drizzle ORM**: Type-safe database toolkit for PostgreSQL operations
- **Session Storage**: PostgreSQL-based session storage (connect-pg-simple)

### UI/UX Libraries
- **Radix UI**: Comprehensive component library for accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Type-safe utility for handling component variants

### Real-time & Communication
- **WebSocket (ws)**: Native WebSocket implementation for real-time updates
- **TanStack Query**: Powerful data synchronization and caching library

### Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking and enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Integration**: Development environment optimization with error overlays and cartographer

### Validation & Forms
- **Zod**: Runtime type validation and schema definition
- **React Hook Form**: Performant forms library with minimal re-renders
- **Hookform Resolvers**: Integration layer between React Hook Form and Zod

### Utilities
- **Date-fns**: Modern date utility library
- **Nanoid**: URL-safe unique string ID generator
- **CLSX & Tailwind Merge**: Utility functions for conditional CSS classes