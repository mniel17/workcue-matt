-- Remove student role and keep only default as the basic role
-- First, update any existing students to be default
UPDATE public.profiles 
SET role = 'default' 
WHERE role = 'student';

-- Update the profiles table constraint to remove student
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_role_check 
CHECK (role IN ('default', 'admin', 'org_owner'));


