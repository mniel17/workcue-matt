## WorkCue Web App – Functional and Architectural Overview

This document explains what WorkCue does, how each app page works, how parts are connected, and the frontend and backend architecture. It also details what data is stored, where, and why, and how data flows through the system.

### What WorkCue Does

WorkCue helps users perform brief, guided “micro-transitions” when starting or ending professional activities. Users can:
- Create and run guided transitions (“rituals”) for enter and exit modes
- Log transition completions (even offline, via a queue that syncs later)
- Configure reminder notifications tied to rituals
- Manage profile preferences (default rituals, display name)
- Join or manage organizations (org owner role); view org analytics
- View admin metrics and manage users (admin role)

The app is built as a PWA with instant-caching patterns and relies on Supabase for authentication, database storage, and an Edge Function for reminder processing. Some reminder scheduling is driven by cron.


## Routing and High-Level Navigation

- Router: `src/routes/router.tsx`
- Layout/Shell: `src/components/Layout.tsx`

Routes under `/app` are rendered inside `Layout`, which contains the header, navigation, and main content outlet. Access to most routes is gated by `ProtectedRoute` using `useInstantAuth()`.

Primary `/app` routes (Landing excluded):
- `/app/home` → Home
- `/app/rituals` → Rituals
- `/app/notify` → Notify (Reminders)
- `/app/profile` → Profile & Settings
- `/app/organization` → Organization (visible to `org_owner`)
- `/app/admin` → Admin Dashboard (visible to `admin`)
- `/app/admin/users` → User Management (visible to `admin`)
- `/app/about` → About


## Page-by-Page Functionality

### Home (`src/pages/Home.tsx`)
- Purpose: Let a user choose between Enter or Exit transition, pick a ritual (with preferred ritual auto-sorted to the top), and run it immediately.
- Data:
  - `useInstantAuth()` for user
  - `useInstantRituals()` for rituals from cache/DB
  - Profile fetched via `db.getProfile(user.id)` to determine preferred rituals
  - Transition completions are queued via `useOnlineQueue(user?.id)` and persisted in the background with `db.createTransition()`
- Flow:
  1) User selects Enter or Exit mode
  2) User selects a ritual (preferred ritual appears first)
  3) On completion → queued transition record created; if online, immediately synced; otherwise stored offline and synced later
- UX: No loading spinners on rituals because cache-first pattern is used (instant rendering); errors show a friendly state.

### Rituals (`src/pages/Rituals.tsx`)
- Purpose: Full CRUD for user-owned rituals and running them. Also supports auto-start via `?start=<ritualId>` (e.g., deep-linked from notifications).
- Data:
  - `useInstantRituals()` (cache+Supabase-backed) provides `rituals`, `createRitual`, `updateRitual`, `deleteRitual`, `getPreferredRitual`
  - User profile loaded for preferred ritual display ordering
  - Transition completions queued via `useOnlineQueue`
- Flow:
  - Create/Edit via inline form; persisted to `rituals` table
  - Delete user-created rituals (defaults remain non-editable)
  - Running a ritual queues a transition identical to Home
- UX: Separate sections for Enter and Exit rituals with “no data” callouts when empty.

### Notify – Reminders (`src/pages/Notify.tsx`)
- Purpose: Configure reminder notifications, optionally attaching a ritual so clicking a notification opens the ritual ready to start.
- Data:
  - `useInstantNotifications(userId)` handles:
    - Loading notifications (cache→DB) for the user from `notifications` table
    - Creating or deleting notifications
    - Refreshing local state
  - `usePushNotifications()` handles Web Push subscription and capability checks
  - `useInstantRituals()` provides rituals for attachment
  - `db.updateNotification()` used for bulk toggles
- Flow:
  - Users must grant Notification permission and establish a push subscription before scheduling
  - Create/edit form collects title, optional ritual, local time (converted to UTC for storage), and day-of-week list
  - Inline editing supported for individual notifications; a “Master Switch” toggles all on/off
- Why UTC: Times are stored in UTC in DB, then converted to local for display so reminders trigger consistently server-side.

### Profile & Settings (`src/pages/Profile.tsx`)
- Purpose: Manage profile info, preferred rituals, push notification setup, and organization membership.
- Data:
  - `useInstantAuth()` provides `user`, `profile`, `refreshProfile`
  - `useInstantRituals()` provides lists for preferred ritual dropdowns
  - `useInstantNotifications()` provides permission state
  - `usePushNotifications()` provides subscription status and a test notification action
  - Organization details loaded via `db.getOrganizationById(profile.organization_id)`
- Actions:
  - Save profile updates via `db.updateProfile()` (preferences and display name)
  - Join org via code using `useInstantOrganizations().joinOrganization(code)` and refresh profile
  - Leave org via `db.leaveOrganization(user.id)`
  - Enable/test notifications with push subscription flow

### Organization (`src/pages/Organization.tsx`)
- Visibility: `org_owner` role (exposed from `Layout` navigation if role matches)
- Purpose: Let org owners manage organizations: list, create, view members, remove members, and view quick analytics.
- Data:
  - `useInstantOrganizations()` provides: `organizations`, `createOrganization`, member management utilities
  - Members loaded via `useOrganizationMembers(selectedOrg?.id)`
  - Stats via `useOrganizationAnalytics(selectedOrg?.id)` (high-level overview, e.g., total members, activity)
- Flow:
  - Auto-selects first organization when loaded
  - Create form makes a new org and displays its join code
  - Members tab lists users; can remove members
  - Analytics tab renders an overview component with recent activity metrics

### Admin Dashboard (`src/pages/Admin.tsx`)
- Visibility: `admin` role
- Purpose: System-wide metrics dashboard, switchable time ranges; link to user management
- Data:
  - Pulls active users, transitions per day, average transitions per user, and retention from DB helpers (`db.*` plus a count on `profiles`)
  - Charts rendered by `SimpleChart` component (bar and line)
- Notes: Some granular breakdowns are stubbed (enter/exit split) but totals are displayed.

### User Management (`src/pages/UserManagement.tsx`)
- Visibility: `admin` role
- Purpose: Fetch all users with roles and allow role changes (`default`, `admin`, `org_owner`)
- Data:
  - `db.getAllUsers()` returns profiles joined with email when possible
  - `db.updateUserRole(userId, role)` mutates the role
- UX: Per-user cards with role badges and role toggle buttons; optimistic local state updates.

### About (`src/pages/About.tsx`)
- Static content explaining the intent behind micro-transitions and the app’s mission.


## Frontend Architecture and Organization

- Framework: React + TypeScript with Vite
- Styling: Tailwind CSS
- Routing: React Router v6 (`createBrowserRouter`)
- State and Data:
  - Authentication: `useInstantAuth()` reads Supabase auth and caches profile instantly
  - Caching:
    - `src/lib/instantCache.ts` provides a lightweight in-memory cache with selective `localStorage` persistence for hot paths (e.g., `profile_`, `notifications_`)
    - `src/contexts/CacheContext.tsx` provides a simple React context cache used by some persistent hooks
  - Data fetching hooks (selected):
    - `useInstantRituals()`: cache-first rituals list with fallback defaults if network fails
    - `useOnlineQueue(userId)`: queues `Transition` entries to offline storage and syncs when online
    - `useInstantNotifications(userId)`: cache-first notification list and CRUD methods
    - `useInstantOrganizations()`, `useOrganizationMembers()`, `useOrganizationAnalytics()` for org flows
  - Preloading: `PreloadLink` and light preloader wrappers make route transitions feel instant; `PagePreloader` can wrap routing
- Layout/Shell:
  - `Layout` renders header, role-based navigation, user/org identity snippet, and handles sign-out with timeout protection.
  - Mobile menu mirrors nav and includes sign-out.
- PWA & Offline:
  - `src/lib/pwa.ts` registers service worker, manages install prompts, simple notification helpers, and offline storage helpers (`workcue_offline_*` keys)
  - Offline queue in `useOnlineQueue` persists transitions locally and syncs to Supabase when connectivity returns


## Backend Architecture

### Supabase Client and DB Helpers
- File: `src/lib/supabase.ts`
  - Initializes Supabase client using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
  - Exposes `supabase` and a `db` helper object for common operations:
    - Profiles: `getProfile`, `updateProfile`, etc.
    - Rituals: `getRituals(kind?)`, create/update/delete
    - Transitions: `createTransition`
    - Notifications: read/create/update/delete (and list by user)
    - Organizations: create/join/leave, load members
    - Admin metrics helpers (active users, transitions per day, retention, etc.)

### Edge Function and Cron for Reminders
- Edge Function: `supabase/functions/send-reminders/index.ts` (invoked by server job)
- Scheduled Trigger:
  - Vercel cron route: `api/cron/send-reminders.ts` calls `supabase.functions.invoke('send-reminders')`
  - `vercel.json` has a crons entry to run the above on schedule
- Database-level cron (optional or in-progress):
  - Migrations in `supabase/migrations_backup/*` include `process_reminder_notifications()` and `pg_cron` setup to periodically select due notifications and process them server-side
- Why server-side:
  - Service workers are unreliable for long-lived timers
  - Central cron ensures reminders are evaluated in UTC with consistent timezone handling


## Data Model (Key Entities)

Type definitions reference: `src/types/index.ts`

- Profile (`profiles`)
  - `id`, `role` (`default` | `admin` | `org_owner`)
  - `display_name`, `preferred_enter_ritual_id`, `preferred_exit_ritual_id`
  - `organization_id`, `organization_role` (e.g., `supervisor`, `member`)
  - `push_subscription` (web-push subscription JSON)

- Ritual (`rituals`)
  - `id`, `owner_id`, `title`, `instructions`, `duration_seconds`, `kind` (`enter` | `exit`), `is_default`
  - Defaults are global and non-editable; user-created rituals are editable/deletable

- Transition (`transitions`)
  - `id`, `user_id`, `ritual_id`, `kind`, `completed_at`
  - Logged when a user completes a ritual; written via `db.createTransition()`; queued offline as needed

- Notification (`notifications`)
  - `id`, `user_id`, `title`, optional `ritual_id`
  - `hour`, `minute` (UTC), `days_of_week` (array), `is_active`
  - Used by cron/Edge Function to find due reminders and send push notifications

- Organization (`organizations`)
  - `id`, `name`, `code`, `created_by`, `supervisor_id`, timestamps
  - Members are derived from `profiles` with `organization_id` + analytics views/helpers


## What Is Stored and Why (and How It’s Retrieved)

- Authentication session: Supabase Auth; `useInstantAuth()` keeps user+profile in local UI state and caches profile to accelerate startup
- Profiles: in `profiles` table; read to build personalized UI (e.g., preferred rituals, role-based navigation), updated from Profile page
- Rituals: in `rituals` table; read on Home/Rituals; defaults shipped from DB (or fallback constants when offline/errors) to guarantee an experience without spinners
- Transitions: in `transitions` table; appended each time a ritual completes to enable analytics; queued offline and synced when online
- Notifications: in `notifications` table; read to display/manage reminders; server-side processes them at scheduled times; UTC fields ensure consistency across timezones
- Organizations: in `organizations` table; fetched for owners and members; analytics combine transitions and membership for overview

Retrieval Patterns:
- Hooks use instant cache to render immediately and then refresh from DB if needed
- Explicit refresh functions exist where appropriate (e.g., notifications)
- PWA offline storage stores queued transitions under `workcue_offline_transitions_<userId>`


## Interconnections and Data Flows

- Home/Rituals → `useInstantRituals()` → Supabase `rituals` (+ instant cache) → selected ritual → `useOnlineQueue()` → `db.createTransition()`
- Profile → `db.updateProfile()` updates preferences; preference IDs reorder rituals in Home/Rituals via `getPreferredRitual`
- Notify → `useInstantNotifications()` → stores UTC time/day rules in `notifications`; when due, cron/Edge Function sends push; clicking can deep-link to `/app/rituals?start=<id>`
- Organization → `useInstantOrganizations()` et al. → list orgs, members, analytics; ties to `profiles` and transitions
- Admin → `db` analytics helpers aggregate transitions and user activity; charts render trends and counts


## Operational Notes

- Environment variables:
  - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` for client
  - Server-side cron/Edge needs `SUPABASE_SERVICE_ROLE_KEY`
- Timezones:
  - User input is collected in local time; converted to UTC for storage (`src/lib/timezone.ts`)
  - Display converts UTC back to local
- Reliability:
  - Offline queue for transitions ensures no data loss if the network is unavailable
  - Server-side cron alleviates service worker scheduling limitations


## Summary

WorkCue provides a streamlined, offline-capable experience to guide and log micro-transitions, schedule consistent reminders, and, for privileged roles, manage organizations and system users. The frontend is cache-first for instant UX, while the backend (Supabase DB + Edge Function + cron) centralizes authentication, storage, and reliable reminder delivery.




