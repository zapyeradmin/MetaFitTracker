# MetaFit - Personalized Fitness Application

## Overview

MetaFit is a comprehensive fitness and nutrition application designed to provide personalized meal plans and metabolic calculations. It helps users achieve their fitness goals through evidence-based nutrition planning by calculating Basal Metabolic Rate (BMR), Total Daily Energy Expenditure (TDEE), and macronutrient distribution. The project aims to integrate advanced AI for meal plan generation, leveraging scientific food databases for precise nutritional guidance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query)
- **UI Framework**: Shadcn/ui (built on Radix UI)
- **Styling**: Tailwind CSS with custom CSS variables (emerald theme)
- **Charts**: Recharts for data visualization
- **UI/UX Decisions**: Consistent emerald green design pattern, glass morphism effects, gradient backgrounds, responsive layouts for mobile and desktop, animated components, custom icons (Lucide React, PNGs). Full-width web display.

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Authentication**: Custom authentication system with password hashing and session management, replacing Replit Auth. Role-based access control (Super Admin).
- **API Design**: RESTful API with error handling.
- **Microservices**: Integration with a FastAPI microservice for AI-driven meal plan generation.

### Data Storage
- **Primary Database**: PostgreSQL (Neon serverless)
- **ORM**: Drizzle ORM
- **Session Storage**: PostgreSQL table-based
- **Migrations**: Drizzle Kit

### Key Features / Technical Implementations
- **Authentication System**: Custom login/signup, session management, user roles, secure authentication flow.
- **User Profile & Anamnesis**: Multi-step form for comprehensive health data collection (anamnesis), automatic synchronization of anamnesis data to user profiles, dynamic display of user information.
- **Metabolic Calculations**: Implementation of Mifflin-St Jeor equation for BMR, activity factor-based TDEE, caloric goals, and customizable macronutrient distribution.
- **Data Visualization**: Interactive charts for macro distribution and progress tracking.
- **AI Meal Planning (Microservice)**: FastAPI service with mathematical optimization (scipy) for personalized meal plans, Pydantic models for foods and meal plans, integration with a scientific food database.
- **Food Database Management**: PostgreSQL table `foods` containing 593 scientifically validated food items (from Brazilian food composition tables), with endpoints for search, filtering, and bulk import.
- **Equivalency System**: Algorithm to generate nutritional equivalencies for all food items, displayed in the UI.
- **PDF Export**: Integration of user's personal and anamnesis data into printable meal plan PDFs.
- **Deployment**: Replit Autoscale deployment, `npm run build` and `npm run start` commands.

## External Dependencies

- **Database Hosting**: Neon Database (serverless PostgreSQL)
- **Deployment Platform**: Replit
- **UI Primitives**: Radix UI
- **Icon Library**: Lucide React
- **Fonts**: Google Fonts (Inter, Poppins)
- **AI Microservice Framework**: FastAPI (Python)
- **AI Optimization Library**: Scipy (Python)