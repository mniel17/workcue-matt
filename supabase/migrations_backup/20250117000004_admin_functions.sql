-- Admin dashboard functions
create or replace function public.get_active_users(days_back int default 7)
returns table (
  active_users bigint,
  total_users bigint
)
language sql
security definer
as $$
  select 
    count(distinct t.user_id) as active_users,
    count(distinct p.id) as total_users
  from public.profiles p
  left join public.transitions t on p.id = t.user_id 
    and t.completed_at >= now() - interval '1 day' * days_back
  where public.is_admin();
$$;

create or replace function public.get_transitions_per_day(days_back int default 14)
returns table (
  date date,
  enter_count bigint,
  exit_count bigint,
  total_count bigint
)
language sql
security definer
as $$
  select 
    t.completed_at::date as date,
    count(*) filter (where t.kind = 'enter') as enter_count,
    count(*) filter (where t.kind = 'exit') as exit_count,
    count(*) as total_count
  from public.transitions t
  where t.completed_at >= now() - interval '1 day' * days_back
    and public.is_admin()
  group by t.completed_at::date
  order by date desc;
$$;

create or replace function public.get_avg_transitions_per_user(days_back int default 7)
returns table (
  avg_transitions numeric
)
language sql
security definer
as $$
  select 
    case 
      when count(distinct t.user_id) > 0 
      then round(count(*)::numeric / count(distinct t.user_id), 2)
      else 0
    end as avg_transitions
  from public.transitions t
  where t.completed_at >= now() - interval '1 day' * days_back
    and public.is_admin();
$$;

create or replace function public.get_retention_data()
returns table (
  current_week_users bigint,
  previous_week_users bigint,
  retention_rate numeric
)
language sql
security definer
as $$
  with current_week as (
    select distinct user_id
    from public.transitions
    where completed_at >= date_trunc('week', now())
      and completed_at < date_trunc('week', now()) + interval '1 week'
  ),
  previous_week as (
    select distinct user_id
    from public.transitions
    where completed_at >= date_trunc('week', now()) - interval '1 week'
      and completed_at < date_trunc('week', now())
  ),
  retained_users as (
    select count(*) as count
    from current_week cw
    join previous_week pw on cw.user_id = pw.user_id
  )
  select 
    (select count(*) from current_week) as current_week_users,
    (select count(*) from previous_week) as previous_week_users,
    case 
      when (select count(*) from previous_week) > 0
      then round(
        (select count from retained_users)::numeric / 
        (select count(*) from previous_week)::numeric * 100, 
        2
      )
      else 0
    end as retention_rate
  where public.is_admin();
$$;
