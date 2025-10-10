-- Allow organization supervisors to read transitions for users in their organization
-- This policy references profiles and organizations (not transitions), so no recursion

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'transitions' 
      AND policyname = 'Supervisors can read org transitions'
  ) THEN
    CREATE POLICY "Supervisors can read org transitions"
    ON public.transitions
    FOR SELECT
    USING (
      EXISTS (
        SELECT 1
        FROM public.profiles p
        JOIN public.organizations o ON o.id = p.organization_id
        WHERE p.id = public.transitions.user_id
          AND o.supervisor_id = auth.uid()
      )
    );
  END IF;
END $$;


