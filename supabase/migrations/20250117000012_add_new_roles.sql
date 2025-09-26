-- Add new role types: 'default' and 'org_owner'
-- Update the profiles table to support new roles
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_role_check 
CHECK (role IN ('student', 'admin', 'default', 'org_owner'));

-- Update the organization_members table to support 'owner' role
ALTER TABLE public.organization_members 
DROP CONSTRAINT IF EXISTS organization_members_role_check;

ALTER TABLE public.organization_members 
ADD CONSTRAINT organization_members_role_check 
CHECK (role IN ('admin', 'supervisor', 'member', 'owner'));

-- Update the profiles table organization_role constraint
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_organization_role_check;

ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_organization_role_check 
CHECK (organization_role IN ('admin', 'supervisor', 'member', 'owner'));


