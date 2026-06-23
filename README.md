# PrOclock — Intelligent Strength Coach

A personalized strength and Olympic lifting coach that evaluates goal realism, generates periodized training cycles, adapts programming based on logged workouts, and tracks your probability of hitting your target PR.

## Features

- **Goal Realism Engine** — Live probability score with suggestions before you commit
- **Programming Engine** — Full training cycle with periodization (accumulation → intensification → deload → peak)
- **Auto Warmup Calculator** — Warmup sets calculated for every working weight
- **Workout Logging** — Log weight, reps, RPE, notes, mood, fatigue, sleep, energy
- **Readiness Tracking** — Pre-workout readiness score with volume recommendations
- **Adaptive Programming** — Future workouts adjust based on performance and RPE
- **Dynamic Goal Probability** — Success probability updates after every session
- **Dashboard & Analytics** — Compliance, projected PR, probability trends, volume charts

## Tech Stack

- Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui
- Supabase (Auth + PostgreSQL)
- Recharts
- Turborepo monorepo

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the migration in `supabase/migrations/001_initial_schema.sql` via the Supabase SQL Editor
3. Copy env vars to `apps/web/.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
apps/web/          Next.js app (pages, auth, dashboard)
packages/coach-engine/   Goal realism, programming, adaptation logic
packages/ui/       Shared shadcn/ui components
supabase/migrations/     PostgreSQL schema + RLS policies
```

## User Flow

1. Sign up / sign in
2. Create a goal (movement, current PR, goal PR, duration, experience)
3. Review realism score → generate full training cycle
4. Start workout → complete readiness check → log sets
5. Dashboard updates probability, projected PR, and next workout
6. Analytics shows trends over time

## Adding UI Components

```bash
npx shadcn@latest add card -c apps/web
```

Components are added to `packages/ui/src/components`.
