# WorkCue Steering Guide

This guide provides a concise overview of the WorkCue app architecture, key flows, and conventions to help contributors navigate and extend the codebase confidently.

## Purpose and Scope
- **Goal**: Help nurses and nursing students manage role micro‑transitions using visual rituals and reminders.
- **Stack**: React + Vite + TypeScript, Tailwind CSS, Supabase (Auth, Postgres, RLS), PWA via `vite-plugin-pwa`.
- **Deploy**: Vercel/Netlify static hosting; Supabase managed backend.

## High-Level Architecture
- **Client SPA** served statically; all dynamic data via Supabase.
- **Auth**: Supabase Auth session persisted locally; instant user/profile availability via caching.
- **Data access layer**: `src/lib/supabase.ts` centralizes Supabase client and typed helper methods.
- **Routing**: `react-router-dom` v6 in `src/routes/router.tsx` with `ProtectedRoute` for auth/admin gating.
- **State & Caching**: Lightweight "instant" caches (`src/lib/instantCache.ts`) + `CacheProvider` context.
- **PWA**: Service worker, offline caching, install prompts, vibration, and notification utilities in `src/lib/pwa.ts` + Vite PWA plugin config.

## Key Directories
- `src/components/`: Reusable UI (buttons, cards, dialogs, skeletons) and feature widgets (analytics, charts).
- `src/pages/`: Route views (`Home`, `Rituals`, `Notify`, `Profile`, `Organization`, `Admin`, `UserManagement`, auth pages).
- `src/hooks/`: Data and UX hooks (auth, rituals, notifications, organizations, realtime/instant variants).
- `src/lib/`: Core utilities: Supabase client and DB helpers, PWA helpers, preloaders, cache.
- `src/routes/`: Router configuration and route protection.
- `supabase/migrations/`: SQL schema, RLS policies, functions, and analytics helpers.

## Core Modules and Responsibilities
- `src/lib/supabase.ts`
  - Initializes Supabase client from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
  - Exposes `db` helpers for profiles, rituals, transitions, notifications, organizations, analytics (both RPC and direct queries with joins/filters).
- `src/hooks/useInstantAuth.ts` and `src/hooks/useAuthPersistent.ts`
  - Manage session, user, and profile; listen to `onAuthStateChange`; cache profile to localStorage/context.
  - Provide `signIn`, `signUp`, `signOut` with fast UI readiness and graceful fallbacks.
- `src/components/ProtectedRoute.tsx`
  - Gated routing based on `user` and `profile.role`; supports `requireAdmin`.
- `src/lib/pwa.ts` + `vite.config.ts`
  - Install prompt handling, notifications, vibration, online/offline listeners; PWA plugin config adds SW and runtime caching of Supabase REST.
- Analytics
  - Hooks: `useOrganizationAnalytics.ts` and related instant org hooks; cache results in-memory.
  - SQL: migrations add `organization_analytics`, `member_analytics`, and helper functions for on-demand aggregation.

## Routing and Navigation
- Defined in `src/routes/router.tsx` with nested `/app/*` routes under `Layout`.
- Public routes: `/`, `/signin`, `/signup`.
- Protected routes: `/app/home`, `/app/rituals`, `/app/notify`, `/app/profile`, `/app/organization`.
- Admin-only: `/app/admin`, `/app/admin/users` (via `requireAdmin`).

## Data Model (selected)
- `profiles`: id, role (`default` | `admin` | `org_owner`), organization relations, preferred rituals.
- `rituals`: id, title, kind (`enter` | `exit`), `duration_seconds`, defaults.
- `transitions`: user ritual completion events with timestamps and joins to `rituals`.
- `notifications`: user-scheduled reminders.
- Organization analytics tables for daily aggregates and member summaries.

## Auth Flow
1. App bootstraps: `App.tsx` initializes PWA; router mounted inside `CacheProvider`/`PagePreloader`.
2. Auth hooks read session via `supabase.auth.getSession()` and subscribe to `onAuthStateChange`.
3. On session, profile loads via `db.getProfile` with cache and localStorage hydration.
4. `ProtectedRoute` blocks or forwards users; admin routes check `profile.role`.

## PWA/Offline Strategy
- `vite-plugin-pwa` configured with `registerType: 'autoUpdate'` and a runtime cache for Supabase REST (Stale-While-Revalidate).
- `pwa.ts` exposes `isOnline`, storage helpers for offline data, notification permission flow, and install prompt handling.
- `InstallPWA` component surfaces install UI when eligible.

## Caching and Preloading
- `CacheProvider` (`src/contexts/CacheContext.tsx`) and `instantCache` are used by hooks to avoid spinners and reduce requests.
- Hover preloading (`useHoverPreload`) prepares routes on intent.

## Testing
- Vitest + Testing Library; jsdom environment via `src/test/setup.ts`.
- Component tests in `src/components/__tests__/`.

## Environment and Configuration
- `.env.local` (copy from `env.local.example`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- Hosting configs: `vercel.json`, `netlify.toml` (history fallback and SW headers).

## Conventions
- TypeScript with explicit types for public APIs and exported functions.
- Prefer early returns; avoid deep nesting; handle errors meaningfully.
- Keep helper logic in `src/lib/supabase.ts`; do not query Supabase directly from components.
- Use hooks to encapsulate side-effects and cache behavior.
- UI in `components/`; pages compose components and hooks.

## Adding a Feature (Checklist)
1. Define types in `src/types` if needed.
2. Add/extend DB helpers in `src/lib/supabase.ts` (and SQL migration if schema changes).
3. Create a hook in `src/hooks/` for data fetching/caching.
4. Build UI in `src/components/` and compose in a `src/pages/*` view.
5. Protect routes with `ProtectedRoute` and wire into `src/routes/router.tsx`.
6. Add tests under `src/components/__tests__/` or hook tests as appropriate.

## Common Pitfalls
- Missing env vars: `supabase.ts` throws if `VITE_SUPABASE_*` not set.
- RLS policies: ensure migrations applied; otherwise queries may silently return empty datasets.
- Admin gating: use `requireAdmin` and verify `profile.role` is set and cached.
- PWA caching: after SW changes, hard refresh or unregister old SW when debugging.

## Glossary
- **Ritual**: Guided sequence to enter/exit a role.
- **Transition**: A completed ritual event, recorded with timestamp and kind.
- **Organization**: Grouping of profiles; used for analytics aggregation and membership roles.


