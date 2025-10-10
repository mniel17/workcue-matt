-- Fix organization visibility to support multiple organizations per org_owner
-- Current system only allows one org per user via profiles.organization_id
-- New system: org_owners can see orgs they created + orgs they're members of

-- Drop the restrictive policy
DROP POLICY IF EXISTS "Users can view organizations they belong to" ON organizations;

-- Create new policy that supports multiple organizations
CREATE POLICY "Users can view their organizations" ON organizations
  FOR SELECT USING (
    -- Org owners can see organizations they created
    (created_by = auth.uid() AND EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'org_owner'
    ))
    OR
    -- Anyone can see organizations they're a member of (via profiles.organization_id)
    (id IN (
      SELECT organization_id FROM public.profiles 
      WHERE id = auth.uid() AND organization_id IS NOT NULL
    ))
  );

-- Update create_organization to NOT set profiles.organization_id for org_owners
-- since they can manage multiple orgs and don't need membership in each one
CREATE OR REPLACE FUNCTION public.create_organization(org_name TEXT)
RETURNS TABLE(organization_id UUID, organization_code TEXT) AS $$
DECLARE
  new_org_id UUID;
  org_code TEXT;
  user_role TEXT;
BEGIN
  -- Get the user's role
  SELECT role INTO user_role FROM public.profiles WHERE id = auth.uid();
  
  -- Generate unique code
  LOOP
    org_code := generate_organization_code();
    EXIT WHEN NOT EXISTS (SELECT 1 FROM organizations WHERE code = org_code);
  END LOOP;

  -- Create the organization with supervisor set to creator
  INSERT INTO organizations (name, code, created_by, supervisor_id)
  VALUES (org_name, org_code, auth.uid(), auth.uid())
  RETURNING id INTO new_org_id;

  -- Only set profiles.organization_id for non-org_owners
  -- org_owners can manage multiple orgs and see them via created_by
  IF user_role != 'org_owner' THEN
    UPDATE public.profiles 
    SET organization_id = new_org_id,
        organization_role = 'owner',
        updated_at = now()
    WHERE id = auth.uid();
  END IF;

  RETURN QUERY SELECT new_org_id, org_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Clean up any existing profiles.organization_id for org_owners
-- since they should manage multiple orgs via created_by, not membership
UPDATE public.profiles 
SET organization_id = NULL, 
    organization_role = NULL
WHERE role = 'org_owner';
