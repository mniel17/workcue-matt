-- Fix create_organization function to properly set profiles.organization_id
-- Migration 021 accidentally removed the profiles update, breaking organization visibility

CREATE OR REPLACE FUNCTION public.create_organization(org_name TEXT)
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

  -- Create the organization with supervisor set to creator
  INSERT INTO organizations (name, code, created_by, supervisor_id)
  VALUES (org_name, org_code, auth.uid(), auth.uid())
  RETURNING id INTO new_org_id;

  -- CRITICAL: Set the creator's profile to belong to this organization
  -- This was accidentally removed in migration 021, breaking organization visibility
  UPDATE public.profiles 
  SET organization_id = new_org_id,
      organization_role = 'owner',
      updated_at = now()
  WHERE id = auth.uid();

  RETURN QUERY SELECT new_org_id, org_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Also fix any existing org owners who got broken by the missing profiles update
-- Set organization_id for users who created orgs but don't have profiles.organization_id set
UPDATE public.profiles 
SET organization_id = o.id,
    organization_role = 'owner',
    updated_at = now()
FROM organizations o
WHERE profiles.id = o.created_by 
  AND profiles.organization_id IS NULL
  AND profiles.role = 'org_owner';
