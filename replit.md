# Overview

This is a cloud kitchen ordering system built as a full-stack web application. The system enables customers to browse menu items organized by meal type (breakfast, lunch, dinner), add items to their cart, and place orders. It also provides a kitchen management interface for staff to track and update order statuses in real-time.

The application features a customer-facing ordering interface with meal categorization, shopping cart functionality, and checkout process, alongside a kitchen dashboard for order management with status tracking and operational statistics.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with dedicated pages for customer ordering (`/`) and kitchen management (`/kitchen`)
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: React Context for cart management, TanStack Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form processing

## Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL with connection pooling
- **API Design**: RESTful API endpoints with proper HTTP status codes and error handling
- **Development Setup**: Hot reload with Vite middleware integration for seamless development experience

## Database Schema
The system uses a relational PostgreSQL database with the following core entities:
- **Categories**: Organize menu items by meal type (breakfast, lunch, dinner) with display ordering
- **Menu Items**: Products with pricing, descriptions, availability status, and category relationships
- **Customers**: Customer information including contact details and addresses
- **Orders**: Order records with status tracking, totals, and customer relationships
- **Order Items**: Junction table linking orders to menu items with quantities

Status management uses PostgreSQL enums for order statuses (pending, preparing, ready, delivered, cancelled) and meal types.

## External Dependencies
- **Database**: Neon serverless PostgreSQL for data persistence with connection pooling
- **UI Components**: Radix UI for accessible, unstyled component primitives
- **Styling**: Tailwind CSS for utility-first styling with custom design tokens
- **Icons**: Lucide React for consistent iconography
- **Date Handling**: date-fns for date manipulation and formatting
- **Form Validation**: Zod for runtime type validation and schema definition
- **Development Tools**: ESBuild for production builds, TypeScript for type safety

The application follows a monorepo structure with shared schema definitions between client and server, ensuring type safety across the full stack. The build process creates optimized bundles for both client-side React application and server-side Express API.