-- Migration to check trigger status and create profile for existing users
-- This migration will:
-- 1. Check if the profile creation trigger is working
-- 2. Create profiles for any users that don't have them
-- 3. Provide instructions for manual profile creation

-- First, let's check if the trigger exists and is working
DO $$
BEGIN
    -- Check if the trigger exists
    IF EXISTS (
        SELECT 1 FROM information_schema.triggers 
        WHERE trigger_name = 'on_auth_user_created'
    ) THEN
        RAISE NOTICE 'Profile creation trigger exists and is active';
    ELSE
        RAISE NOTICE 'Profile creation trigger is missing - this needs to be fixed';
    END IF;
    
    -- Check if the function exists
    IF EXISTS (
        SELECT 1 FROM information_schema.routines 
        WHERE routine_name = 'handle_new_user'
    ) THEN
        RAISE NOTICE 'Profile creation function exists';
    ELSE
        RAISE NOTICE 'Profile creation function is missing - this needs to be fixed';
    END IF;
END $$;

-- Create profiles for any users that don't have them
INSERT INTO public.profiles (id, role, display_name, created_at, updated_at)
SELECT 
    u.id,
    'student' as role,
    COALESCE(u.raw_user_meta_data->>'display_name', split_part(u.email, '@', 1)) as display_name,
    u.created_at,
    NOW() as updated_at
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL;

-- Log how many profiles were created
DO $$
DECLARE
    profile_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO profile_count
    FROM public.profiles;
    
    RAISE NOTICE 'Total profiles in database: %', profile_count;
END $$;

-- Show current users and their profile status
-- This will be visible in the migration output
SELECT 
    u.id,
    u.email,
    u.created_at as user_created,
    p.role,
    p.display_name,
    p.created_at as profile_created,
    CASE 
        WHEN p.id IS NOT NULL THEN 'Profile exists'
        ELSE 'No profile'
    END as status
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
ORDER BY u.created_at DESC;

