# Project Guide for AI Agents

## Stack
- **Frontend**: Next.js (App Router, TypeScript, Tailwind CSS v4)
- **Backend**: Node.js, Express.js (CommonJS)
- **Database**: PostgreSQL (`pg` Pool, raw SQL with `$1` placeholders, `DATABASE_URL`)
- **Auth**: JWT (no sessions/cookies)

## Key Files
- `backend/src/index.js` — Express entry point
- `backend/src/config/database.js` — PostgreSQL pool (`DATABASE_URL`)
- `backend/src/config/migrate.js` — Schema migration
- `frontend/src/app/` — Next.js App Router pages

## Conventions
- Arabic primary, English secondary (RTL layout)
- Bilingual DB fields: `title_en`, `title_ar`
- JWT in Authorization header, stored in localStorage
- Centralized error handling via AppError class
- All SQL queries are parameterized ($1, $2 syntax)

## Routes
- `/api/auth/*` — Login, profile, password
- `/api/projects/*` — Project CRUD + reorder
- `/api/blog/*` — Blog CRUD
- `/api/messages/*` — Contact messages
- `/api/skills/*` — Skills CRUD
- `/api/settings/*` — Site settings
- `/api/upload/*` — File upload

## Commands
```bash
# Backend
cd backend && npm run dev    # Development server (port 5000)
cd backend && npm run migrate # Run database migrations
cd backend && npm run seed    # Seed default data

# Frontend
cd frontend && npm run dev   # Development server (port 3000)
cd frontend && npm run build # Production build
```
