# Overview

Record Writer Hub is a full-stack web application that allows users to create, manage, and organize personal notes and records. The application features user authentication, CRUD operations for records, search functionality, and categorization. It's built as a modern web application using React for the frontend, Express.js for the backend, MongoDB Atlas for data storage, and native MongoDB driver for database operations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React and TypeScript, using Vite as the build tool. The application follows a component-based architecture with:

- **UI Framework**: Utilizes shadcn/ui components built on top of Radix UI primitives for a consistent design system
- **Styling**: TailwindCSS for utility-first styling with custom CSS variables for theming
- **State Management**: React Query (@tanstack/react-query) for server state management and React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Authentication**: Context-based authentication system with JWT token storage in localStorage

## Backend Architecture
The server uses Express.js with TypeScript following a modular structure:

- **API Layer**: RESTful endpoints organized in a routes module with middleware for authentication
- **Authentication**: JWT-based authentication with bcryptjs for password hashing
- **Data Access**: Repository pattern implemented through a storage layer that abstracts database operations
- **Middleware**: Custom authentication middleware for protecting routes and request logging
- **Development Setup**: Vite integration for development with hot module replacement

## Database Design
MongoDB Atlas database with native MongoDB driver providing document-based operations:

- **Users Collection**: Stores user credentials and profile information with ObjectId primary keys
- **Records Collection**: Contains user-generated content with title, content, category, and timestamps
- **Relationships**: Referenced relationship between records and users using ObjectId references
- **Schema Validation**: Zod schemas for runtime validation and TypeScript interfaces for type safety

## Authentication & Authorization
JWT-based authentication system with:

- **Token Management**: JWT tokens for stateless authentication stored in localStorage
- **Password Security**: bcryptjs for hashing passwords before storage
- **Route Protection**: Middleware-based route protection for authenticated endpoints
- **User Sessions**: Token-based sessions with automatic token validation

# External Dependencies

## Database
- **MongoDB Atlas**: Primary database using MongoDB Atlas cloud service
- **Native MongoDB Driver**: Direct MongoDB driver for type-safe document operations
- **Connection Management**: MongoDB client connection with automatic reconnection

## Authentication Services
- **JWT**: JSON Web Tokens for stateless authentication
- **bcryptjs**: Password hashing and validation

## UI and Styling
- **Radix UI**: Headless UI components for accessibility and functionality
- **TailwindCSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **shadcn/ui**: Pre-built component library built on Radix UI

## Development Tools
- **Vite**: Build tool and development server with HMR
- **TypeScript**: Type safety across frontend and backend
- **ESLint/Prettier**: Code formatting and linting (implied by project structure)

## Form and Validation
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition
- **@hookform/resolvers**: Integration between React Hook Form and Zod

## Date and Time
- **date-fns**: Date utility library for formatting and manipulation

# Recent Changes

## Dual-Role System Implementation (August 14, 2025)
- Successfully implemented dual-role architecture with Student and Writer user types
- Added role selection to registration form with clear role descriptions
- Created separate dashboards for students and writers with role-specific functionality
- Implemented BookRequest entity with MongoDB storage for student submissions
- Added role-based API endpoints with proper authentication and authorization
- Students can create book requests with subject, category (Observation/Record/Both), and descriptions
- Writers can view, accept, reject, and mark requests as completed
- Applied college-friendly minimal design with soft blue color scheme
- Added comprehensive statistics tracking for both roles

## MongoDB Conversion (August 14, 2025)
- Converted from PostgreSQL + Drizzle ORM to MongoDB Atlas + native driver
- Updated schema definitions to use MongoDB ObjectId and document structure
- Modified storage layer to use MongoDB collections and queries
- Updated API routes to handle ObjectId serialization
- Fixed frontend components to work with ObjectId references
- Authentication system remains JWT-based but now works with MongoDB user storage

## Development Environment
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **MongoDB Integration**: Native MongoDB driver with environment-based connection string