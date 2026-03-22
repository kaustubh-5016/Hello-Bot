# Daily Planner Pro

A comprehensive full-stack daily planning app for developers and students.

## Features
- **Dashboard** — Motivational quote, task progress, Frog Tasks & MITs tracker, LeetCode streak, attendance check-ins
- **Task Manager** — Categories (DSA, Networking, ML, Projects, etc.), priorities, Frog Tasks (🐸) and MITs (⭐), tags, deadlines
- **LeetCode Tracker** — Daily problem log, difficulty, solved/unsolved, automatic streak calculation
- **Habit Tracker** — Custom habits with emoji icons, daily completion toggles, streak tracking
- **Analytics** — Weekly summary: tasks by category, LeetCode stats, habit completion rate, attendance days
- **Skill Roadmaps** — AI-generated learning paths with quiz generation via OpenAI
- **Attendance** — 2-slot daily check-in (morning/evening)
- **Dark Mode** toggle

## Stack
- **Frontend**: React + Vite (artifacts/todo-app), Tailwind CSS, shadcn/ui, Framer Motion, Recharts
- **Backend**: Express 5 (artifacts/api-server), TypeScript
- **Database**: PostgreSQL + Drizzle ORM (lib/db)
- **API Client**: Orval-generated React Query hooks (lib/api-client-react)
- **AI**: OpenAI via Replit AI Integrations (gpt-4o-mini) for roadmap steps and quiz generation

## Architecture
```
artifacts/
  api-server/     — Express 5 REST API on PORT
  todo-app/       — React + Vite frontend on PORT
lib/
  api-spec/       — OpenAPI spec (openapi.yaml) — source of truth
  api-client-react/ — Orval-generated React Query hooks
  api-zod/        — Orval-generated Zod schemas (used by backend)
  db/             — Drizzle ORM schema + client
  integrations-openai-ai-server/ — OpenAI client for backend
```

## Key Files
- `lib/api-spec/openapi.yaml` — OpenAPI spec (add new endpoints here first)
- `artifacts/api-server/src/routes/index.ts` — Route registry
- `lib/db/src/schema/` — Database schema files
- `artifacts/todo-app/src/App.tsx` — Frontend routing

## Database Schema
- `tasks` — Title, date, priority, category, tags, isPinned, isFrogTask, isMIT, notes
- `attendance` — Date, slot (1=morning, 2=evening), checkInTime
- `habits` + `habit_completions` — Habit definitions + daily completions
- `leetcode_entries` + `leetcode_streaks` — LeetCode daily log + streak
- `roadmaps` + `roadmap_steps` + `quiz_questions` + `quiz_attempts` — Skill roadmaps

## Development Commands
```bash
# Run codegen after changing openapi.yaml
pnpm --filter @workspace/api-spec run codegen

# Rebuild API client declarations (after codegen)
pnpm --filter @workspace/api-client-react run build

# Push DB schema changes
pnpm --filter @workspace/db run push-force
```

## Default Data
On first run, seed habits via:
```bash
curl -X POST /api/habits -d '{"name":"Daily Coding","icon":"💻","color":"#6366f1"}'
```
