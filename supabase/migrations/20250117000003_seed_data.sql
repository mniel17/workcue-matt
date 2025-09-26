-- Insert default rituals
insert into public.rituals (kind, title, instructions, duration_seconds, is_default) values
('enter', '60-second Breath + Intention', 'Take 2 deep breaths, then say out loud your focus for this shift. Set your intention to be present and caring.', 60, true),
('enter', 'Quick Centering', 'Stand tall, roll your shoulders back, take one deep breath. You are ready to care for others.', 30, true),
('exit', '90-second Decompress', 'Box breathing: inhale 4 counts, hold 4, exhale 4, hold 4. Repeat 4 times. Drop your shoulders and say "off duty now".', 90, true),
('exit', 'Gratitude Moment', 'Think of one thing that went well today. Take a deep breath and let go of any stress. You did your best.', 45, true);

-- Create a function to automatically create a profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role, display_name)
  values (new.id, 'student', new.raw_user_meta_data->>'display_name');
  return new;
end;
$$;

-- Create trigger to automatically create profile on user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
