-- Allow organization supervisors to read profiles in their organization
-- This policy avoids recursion by referencing only public.organizations in the subquery

-- Note: Existing policy allows users to read only their own profile:
--   CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
-- We add an additional SELECT policy that grants supervisors read access to profiles

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'profiles' 
      AND policyname = 'Supervisors can read org profiles'
  ) THEN
    CREATE POLICY "Supervisors can read org profiles"
    ON public.profiles
    FOR SELECT
    USING (
      organization_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.organizations o
        WHERE o.id = public.profiles.organization_id
          AND o.supervisor_id = auth.uid()
      )
    );
  END IF;
END $$;

-- Optional: If you also want org owners (role = 'org_owner') to read profiles in orgs they created,
-- uncomment the following policy. It also avoids recursion by using organizations table only.
-- CREATE POLICY IF NOT EXISTS "Org owners can read profiles of their orgs"
-- ON public.profiles
-- FOR SELECT
-- USING (
--   organization_id IS NOT NULL
--   AND EXISTS (
--     SELECT 1
--     FROM public.organizations o
--     WHERE o.id = public.profiles.organization_id
--       AND o.created_by = auth.uid()
--   )
-- );


