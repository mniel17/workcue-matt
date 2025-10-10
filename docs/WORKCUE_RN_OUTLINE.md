## WorkCue React Native App – Product and Architecture Outline

This outline mirrors the web app documentation but adapts it for a native mobile implementation built with React Native (or Expo). It defines screen flows, interconnections, data handling, and mobile-specific architectural choices.

### Purpose and Scope

- Deliver the same core value as the web app: fast, reliable guided micro-transitions, reminder notifications, profile/org management, and admin capabilities for privileged roles.
- Optimize for mobile-first UX: instant access to rituals, resilient offline logging, reliable push reminders, and ergonomic navigation.


## Navigation and App Structure

- Navigation: React Navigation (Stack + Bottom Tabs or Drawer)
  - Auth Stack: `Landing` (optional), `SignIn`, `SignUp`
  - App Stack (protected):
    - Tabs: `Home`, `Rituals`, `Profile`
    - Stack screens: `Notify` (Reminders), `Organization` (org_owner), `Admin`, `UserManagement`, `About`
- Guarded routes: Auth gate at navigator level using an auth context (from Supabase auth session) akin to `ProtectedRoute` on web.
- Deep linking: Configure to open `Rituals?start=<id>` from push notifications to auto-start a ritual.


## Screen-by-Screen Outline

### Home
- Choose Enter or Exit mode → list of rituals with preferred ritual first → run ritual → log transition.
- Data: auth user, rituals, profile (preferred IDs), queue for offline logging.
- Actions: queue transition immediately; trigger haptic/vibration when starting/completing.

### Rituals
- CRUD for user rituals (create, edit, delete; defaults read-only); supports auto-start via deep link param.
- Data: cache-first rituals list; profile to prioritize preferred ritual.
- Actions: run ritual and log completion via queue; edit with simple RN forms.

### Notify (Reminders)
- Configure reminders with optional ritual; select local time and days; shows existing reminders; inline edit.
- Requires push permission + device token/subscription; stores times in UTC; converts for display.
- Bulk toggle all reminders on/off.

### Profile
- Display email, role, member since; edit display name and preferred rituals.
- Enable push: request permission then register device for push.
- Organization join/leave by code; show current org name.

### Organization (org_owner)
- List organizations; create new (show generated code); select an org.
- Tabs: Members (list, remove) and Analytics (overview: members/active/transitions/avg).

### Admin
- Dashboard with key metrics and timeframe switcher; link to User Management.

### User Management (admin)
- List all users with roles; change roles with inline buttons.

### About
- Static content explaining micro-transitions and mission.


## Frontend Architecture (React Native)

- Stack: React Native (or Expo), TypeScript, React Navigation.
- UI: RN components + a design system (e.g., NativeWind/Tailwind RN or a component library). Replace web-only components (e.g., `Card`, `Button`) with RN equivalents.
- State and Data:
  - Auth: Supabase JS client tracks session; auth context exposes `user`, `profile`, `loading`, and actions (`signIn`, `signUp`, `signOut`, `refreshProfile`).
  - Caching: In-memory cache similar to `instantCache` and persisted cache via `AsyncStorage` for hot keys (profile, notifications, rituals).
  - Hooks: RN equivalents of `useInstantAuth`, `useInstantRituals`, `useInstantNotifications`, `useOnlineQueue`, `useInstantOrganizations`, etc.
- Preloading/Startup:
  - Splash screen; prefetch profile and rituals to avoid spinners.
  - Defer non-critical loads until after first paint.
- Offline & Haptics:
  - Offline queue uses `AsyncStorage` (`workcue_offline_transitions_<userId>`); sync on connectivity changes.
  - Haptics/Vibration on key interactions (optional via Expo Haptics or `Vibration`).


## Backend Integration (shared with Web)

- Supabase client:
  - Use `@supabase/supabase-js` in RN. Supply `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` (or RN-configured envs).
  - Reuse `db` helper patterns: profiles, rituals, transitions, notifications, organizations, admin metrics.
- Reminders & Notifications:
  - Server-side cron + Supabase Edge Function remains the source of truth for when reminders are due (times stored as UTC).
  - Mobile push:
    - Use FCM (Android) and APNs (iOS) or Expo Notifications. Store device push token/subscription in `profiles.push_subscription`.
    - On due reminders, server triggers push to the device. Notification tap deep links to `Rituals?start=<id>`.


## Data Model (Same Core Entities)

- `profiles`: id, role, display_name, preferred_{enter,exit}_ritual_id, organization_id/role, push_subscription (holds device token details for RN).
- `rituals`: id, owner_id, title, instructions, duration_seconds, kind, is_default.
- `transitions`: id, user_id, ritual_id, kind, completed_at.
- `notifications`: id, user_id, title, ritual_id?, hour (UTC), minute (UTC), days_of_week[], is_active.
- `organizations`: id, name, code, created_by, supervisor_id, timestamps. Members via `profiles` join.


## Storage and Retrieval in RN

- Immediate UX:
  - Read from in-memory cache or `AsyncStorage` first; then refresh from Supabase.
  - Persist hot keys: `profile_<userId>`, `notifications_<userId>`, `rituals`.
- Offline queue:
  - Store unsynced transitions in `AsyncStorage`; listen to NetInfo to sync on reconnect.
- Timezone utilities:
  - Convert local time to UTC for storage; convert UTC to local for display.


## Interactions and Data Flows (RN)

- Home/Rituals → rituals cache/DB → select ritual → queue transition → background sync to `transitions`.
- Profile → update profile → cache write-through → preferred ritual affects order on Home/Rituals.
- Notify → create/update notifications with UTC fields → server cron/Edge sends push → deep link opens ritual.
- Organization → list/create; members load via org id; analytics query views.
- Admin → fetch metrics; charts rendered with RN chart lib.


## Mobile-Specific Considerations

- Push Setup:
  - Use Expo Notifications or native (FCM/APNs). Store device token in `profiles.push_subscription`.
  - Handle permission prompts gracefully; retry flows on failure.
- Background Tasks:
  - Rely on server cron for schedule reliability. Optional local reminders can be scheduled as a UX supplement, not a source of truth.
- Deep Linking:
  - Configure scheme and paths for `Rituals?start=<id>`; ensure navigation handling brings up the ritual view.
- Security:
  - Keep anon key in app but restrict RLS policies appropriately. Server-side service role stays server-only.


## Operational Notes

- Env/config: Use `app.json`/`.env` (Expo) or platform-specific env mgmt; provide Supabase URL/anon key, push config.
- Error handling: surface friendly states; log to device console; consider remote logging (Sentry) for production.
- Accessibility: ensure voiceover labels, sufficient contrast, large-tap targets.


## RN Deliverables Checklist (Phased)

1) Auth shell + navigation scaffold (Auth/App stacks, tabs)
2) Supabase client + auth context + profile preload
3) Rituals: read list, fallback defaults, run ritual, log transition via queue
4) Home: enter/exit flow, preferred ritual ordering
5) Profile: edit display name, set preferred rituals; join/leave org
6) Push: permission + device registration; deep link handling
7) Notify: CRUD reminders with UTC storage; inline edit; bulk toggle
8) Organization (org_owner): list/create org; members; analytics summary
9) Admin (admin): metrics + user management
10) Polish: caching, offline behaviors, haptics, accessibility




