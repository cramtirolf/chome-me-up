# ChoreMeUp

Family chore-tracking mobile app. Family groups, members add/complete/give feedback on
chores, gamified points/streaks reward completion.

## Stack

- **App**: React Native + Expo (TypeScript), tested via Expo Go on physical iPhones
  during development (no paid Apple Developer account needed yet).
- **Backend**: Supabase — Postgres DB, Auth (email/OTP), Realtime sync, Row Level Security.
- **Navigation**: Expo Router (file-based).
- **State/data**: Supabase JS client + React Query for server state.

## Project structure (once scaffolded)

```
app/                  # Expo Router screens (file-based routing)
components/           # Reusable UI components
lib/
  supabase.ts         # Supabase client init
  queries/             # Data-fetching hooks per domain (families, chores, scores)
types/                # Shared TypeScript types (mirrors DB schema)
supabase/
  migrations/          # SQL migrations (source of truth for schema)
```

## Domain model (initial)

- `families` — a household group, has an invite code
- `family_members` — links a user to a family, has a display name/avatar
- `chores` — belongs to a family, has title, points value, recurrence, assignee (optional)
- `chore_completions` — a member marking a chore done, with optional photo/note
- `chore_feedback` — comments/rating left by other members on a completion
- `scores` — derived/aggregated points per member (or computed on the fly via view)

## Conventions

- All data access goes through `lib/queries/` hooks — screens never call Supabase directly.
- Every table has Row Level Security scoped to family membership — no cross-family data leaks.
- Keep components small and screen-specific; promote to `components/` only once reused twice.
- No comments explaining *what* code does — only *why*, when non-obvious (e.g. an RLS quirk).
- This is a pet project: prefer the simplest thing that works over "enterprise" abstractions.

## Testing

- Manual verification via Expo Go on the user's iPhone is the primary test loop for UI/UX.
- Data/query logic gets lightweight unit tests (Jest) where behavior is non-trivial
  (e.g. score calculation, recurrence logic).
