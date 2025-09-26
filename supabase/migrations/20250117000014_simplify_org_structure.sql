-- Simplify organization structure by adding organization_id to profiles
-- and removing the problematic organization_members table

-- First, add organization_id column to profiles if it doesn't exist
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL;

-- Drop existing function first
DROP FUNCTION IF EXISTS join_organization(TEXT);

-- Update the join_organization function to set organization_id in profile instead of organization_members
CREATE OR REPLACE FUNCTION join_organization(org_code TEXT)
RETURNS TABLE(organization_id UUID, organization_name TEXT) AS $$
DECLARE
  org_id UUID;
  org_name TEXT;
BEGIN
  -- Find the organization by code
  SELECT id, name INTO org_id, org_name
  FROM organizations 
  WHERE code = org_code;
  
  IF org_id IS NULL THEN
    RAISE EXCEPTION 'Organization not found';
  END IF;
  
  -- Update the user's profile to set organization_id and organization_role
  UPDATE public.profiles 
  SET organization_id = org_id,
      organization_role = 'member',
      updated_at = now()
  WHERE id = auth.uid();
  
  RETURN QUERY SELECT org_id, org_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing function first
DROP FUNCTION IF EXISTS create_organization(TEXT);

-- Update the create_organization function to also set the creator's organization_id
CREATE OR REPLACE FUNCTION create_organization(org_name TEXT)
RETURNS TABLE(organization_id UUID, organization_code TEXT) AS $$
DECLARE
  new_org_id UUID;
  org_code TEXT;
BEGIN
  -- Generate unique code
  LOOP
    org_code := generate_organization_code();
    EXIT WHEN NOT EXISTS (SELECT 1 FROM organizations WHERE code = org_code);
  END LOOP;
  
  -- Create the organization
  INSERT INTO organizations (name, code, created_by)
  VALUES (org_name, org_code, auth.uid())
  RETURNING id INTO new_org_id;
  
  -- Set the creator as a member by updating their profile
  UPDATE public.profiles 
  SET organization_id = new_org_id,
      updated_at = now()
  WHERE id = auth.uid();
  
  RETURN QUERY SELECT new_org_id, org_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to get organization members (using profiles table)
CREATE OR REPLACE FUNCTION get_organization_members(org_id UUID)
RETURNS TABLE(
  user_id UUID,
  display_name TEXT,
  role TEXT,
  organization_role TEXT,
  joined_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id as user_id,
    p.display_name,
    p.role,
    p.organization_role,
    p.created_at as joined_at
  FROM public.profiles p
  WHERE p.organization_id = org_id
  ORDER BY p.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to update organization role
CREATE OR REPLACE FUNCTION update_organization_role(user_id UUID, new_role TEXT)
RETURNS VOID AS $$
BEGIN
  -- Only allow if the current user is an admin of the same organization
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND organization_id = (SELECT organization_id FROM public.profiles WHERE id = user_id)
    AND role IN ('admin', 'org_owner')
  ) THEN
    RAISE EXCEPTION 'Insufficient permissions';
  END IF;
  
  UPDATE public.profiles 
  SET organization_role = new_role,
      updated_at = now()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
