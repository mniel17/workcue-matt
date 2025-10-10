-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create profiles table (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'admin')),
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create rituals table
create table if not exists public.rituals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  kind text not null check (kind in ('enter','exit')),
  title text not null,
  instructions text not null,
  duration_seconds int check (duration_seconds > 0),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create transitions table (logs completed transitions)
create table if not exists public.transitions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  ritual_id uuid references public.rituals(id) on delete set null,
  kind text not null check (kind in ('enter','exit')),
  completed_at timestamptz not null default now()
);

-- Create notifications table (user-scheduled reminders)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  hour int check (hour between 0 and 23),
  minute int check (minute between 0 and 59),
  days_of_week int[] default '{1,2,3,4,5}', -- 1=Mon ... 7=Sun
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create indexes for better performance
create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_rituals_owner_kind on public.rituals(owner_id, kind);
create index if not exists idx_rituals_default on public.rituals(is_default);
create index if not exists idx_transitions_user_date on public.transitions(user_id, completed_at);
create index if not exists idx_transitions_kind_date on public.transitions(kind, completed_at);
create index if not exists idx_notifications_user_active on public.notifications(user_id, is_active);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.rituals enable row level security;
alter table public.transitions enable row level security;
alter table public.notifications enable row level security;
