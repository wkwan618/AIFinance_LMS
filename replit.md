# Finance Course LMS

## Overview
Learning Management System for CityU MBA Program's "Advanced Derivatives & AI in Finance" course. Migrated from Cloudflare Pages (D1/R2) to Replit environment with PostgreSQL.

## Recent Changes
- **January 2026**: Full migration from Cloudflare to Replit
  - Replaced D1 (SQLite) with PostgreSQL
  - Created PostgreSQL adapter utilities in src/utils/pg.ts
  - Removed Cloudflare-specific type definitions
  - Configured Vite for Replit (port 5000, allow all hosts)

## Project Architecture

### Tech Stack
- **Framework**: Hono (lightweight web framework)
- **Frontend**: JSX/TSX with Tailwind CSS (via CDN)
- **Database**: PostgreSQL (via pg package)
- **Build Tool**: Vite with @hono/vite-dev-server

### Directory Structure
```
src/
  index.tsx          # Main entry point with routes
  types.ts           # TypeScript type definitions
  db/
    schema.sql       # PostgreSQL schema
  middleware/
    auth.ts          # Authentication middleware
  routes/
    admin.tsx        # Admin panel routes
    api.tsx          # API routes
    lessons.tsx      # Lesson delivery routes
  utils/
    pg.ts            # PostgreSQL connection pool
    db.ts            # Database query utilities
    auth.tsx         # Auth utilities
public/
  static/            # Static assets (JS, CSS)
```

### Database Schema
- `users`: Student and professor accounts
- `cohorts`: Course cohorts
- `lessons`: Course lesson content
- `attendance`: Session attendance tracking
- `assignments`: Course assignments
- `submissions`: Student assignment submissions
- `admin_sessions`: Authentication sessions

### Demo Credentials
- Email: professor@cityu.edu.hk
- Password: Admin123!

## User Preferences
- Keep configuration in single config files where possible
- Use PostgreSQL for all data persistence

## Notes
- R2 storage functionality is not available in Replit; file uploads store metadata only
- AI grading functionality requires OpenAI API key configuration
