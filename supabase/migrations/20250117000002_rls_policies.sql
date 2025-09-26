-- Helper function to check if user is admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
as $$
  select exists (
    select 1 from public.profiles 
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Profiles policies
create policy "Users can view their own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Rituals policies
create policy "Users can view default rituals and their own" on public.rituals
  for select using (is_default = true or owner_id = auth.uid());

create policy "Users can create their own rituals" on public.rituals
  for insert with check (owner_id = auth.uid());

create policy "Users can update their own rituals" on public.rituals
  for update using (owner_id = auth.uid());

create policy "Users can delete their own rituals" on public.rituals
  for delete using (owner_id = auth.uid());

-- Transitions policies
create policy "Users can view their own transitions" on public.transitions
  for select using (user_id = auth.uid());

create policy "Users can create their own transitions" on public.transitions
  for insert with check (user_id = auth.uid());

-- Notifications policies
create policy "Users can view their own notifications" on public.notifications
  for select using (user_id = auth.uid());

create policy "Users can create their own notifications" on public.notifications
  for insert with check (user_id = auth.uid());

create policy "Users can update their own notifications" on public.notifications
  for update using (user_id = auth.uid());

create policy "Users can delete their own notifications" on public.notifications
  for delete using (user_id = auth.uid());

-- Admin-only policies for aggregate data
create policy "Admins can view all profiles" on public.profiles
  for select using (public.is_admin());

create policy "Admins can view all transitions" on public.transitions
  for select using (public.is_admin());

create policy "Admins can view all rituals" on public.rituals
  for select using (public.is_admin());
