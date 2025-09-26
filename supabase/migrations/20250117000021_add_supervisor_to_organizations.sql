-- Add supervisor_id to organizations and set creator as supervisor on creation

-- 1) Add column
ALTER TABLE IF EXISTS public.organizations
  ADD COLUMN IF NOT EXISTS supervisor_id UUID REFERENCES auth.users(id);

-- 2) Backfill existing rows: set supervisor_id to created_by where null
UPDATE public.organizations
SET supervisor_id = created_by
WHERE supervisor_id IS NULL;

-- 3) Update create_organization to set supervisor_id to auth.uid()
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

  -- If you're using profiles to mark org membership, keep existing behavior
  -- (No op changes here; membership logic handled elsewhere in later migrations)

  RETURN QUERY SELECT new_org_id, org_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4) Optional: policy updates if needed later can consider supervisor_id for permissions




