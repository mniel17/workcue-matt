-- Script to manually create a profile for an existing user
-- Replace 'your-user-id-here' with the actual user ID from auth.users table

-- First, let's see what users exist
SELECT id, email, created_at FROM auth.users;

-- Then create a profile for your user (replace the UUID with your actual user ID)
-- You can get the user ID from the query above
INSERT INTO public.profiles (id, role, display_name, created_at, updated_at)
VALUES (
  'your-user-id-here',  -- Replace with actual user ID
  'student',            -- or 'admin' if you want admin access
  'Your Display Name',  -- Replace with desired display name
  NOW(),
  NOW()
);

-- If you want to make yourself an admin, run this after creating the profile:
-- UPDATE public.profiles SET role = 'admin' WHERE id = 'your-user-id-here';

-- Check if the profile was created successfully
SELECT * FROM public.profiles WHERE id = 'your-user-id-here';

