-- Enable RLS and add organization-scoped SELECT policies for profiles and transitions

-- Ensure RLS is enabled
ALTER TABLE IF EXISTS profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS transitions ENABLE ROW LEVEL SECURITY;

-- Grant SELECT to authenticated (policies still apply)
GRANT SELECT ON profiles TO authenticated;
GRANT SELECT ON transitions TO authenticated;

-- Define directly to avoid nested dollar-quoting issues during migration
CREATE OR REPLACE FUNCTION public.current_user_org_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id
  FROM profiles
  WHERE id = auth.uid()
$$;

CREATE OR REPLACE FUNCTION public.same_org(target_user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM profiles p_member
    JOIN profiles p_self ON p_self.id = auth.uid()
    WHERE p_member.id = target_user_id
      AND p_member.organization_id IS NOT NULL
      AND p_member.organization_id = p_self.organization_id
  )
$$;

-- Grant EXECUTE on helper functions
GRANT EXECUTE ON FUNCTION public.current_user_org_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.same_org(uuid) TO authenticated;

-- Drop and recreate policy: org members can read org profiles (use helper to avoid recursion)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'org members can read org profiles'
  ) THEN
    EXECUTE 'DROP POLICY "org members can read org profiles" ON profiles';
  END IF;
  EXECUTE 'CREATE POLICY "org members can read org profiles" ON profiles
    FOR SELECT USING (
      organization_id IS NOT NULL
      AND organization_id = public.current_user_org_id()
    )';
END $$;

-- Create policy: org members can read org transitions
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'transitions' AND policyname = 'org members can read org transitions'
  ) THEN
    EXECUTE 'DROP POLICY "org members can read org transitions" ON transitions';
  END IF;
  EXECUTE 'CREATE POLICY "org members can read org transitions" ON transitions
    FOR SELECT USING (
      public.same_org(transitions.user_id)
    )';
END $$;


