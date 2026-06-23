# Strength Coach — Project Context

## What this app does
Helps athletes plan and track strength goals with adaptive programming.

## Tech stack
- Next.js 15 (App Router)
- TypeScript
- Tailwind + shadcn/ui
- Supabase (auth + database)
- Recharts

## Current status
Phase 1 in progress: Sign up + Goal creation

## Database schema
(paste your schema here once built)

## Phases
- [x] Phase 1: Auth + Goal creation
- [ ] Phase 2: Realism score
- [ ] Phase 3: Program generation
- [ ] Phase 4: Workout logging + readiness
- [ ] Phase 5: Adaptive engine
- [ ] Phase 6: Dashboard + analytics

## Rules for Cursor
- Always use server components for data fetching
- All DB logic goes through /lib/supabase.ts
- Never hardcode weights or percentages in UI components
- Keep programming logic in /lib/programming.ts
