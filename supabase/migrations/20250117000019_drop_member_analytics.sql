-- Drop unused member_analytics artifacts
-- This migration removes the member_analytics table and related objects that are no longer used.

-- 1) Drop functions referencing member_analytics (if they exist)
DROP FUNCTION IF EXISTS get_member_analytics_range(UUID, DATE, DATE);

-- 2) Drop policies on member_analytics (if they exist)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'member_analytics' AND policyname = 'Organization members can view member analytics'
  ) THEN
    EXECUTE 'DROP POLICY "Organization members can view member analytics" ON member_analytics';
  END IF;
END $$;

-- 3) Revoke grants (if any were set)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.role_table_grants 
    WHERE table_schema = 'public' AND table_name = 'member_analytics' AND grantee = 'authenticated'
  ) THEN
    EXECUTE 'REVOKE ALL ON TABLE member_analytics FROM authenticated';
  END IF;
END $$;

-- 4) Drop indexes explicitly (optional; DROP TABLE will also cascade)
DROP INDEX IF EXISTS idx_member_analytics_org_user_date;
DROP INDEX IF EXISTS idx_member_analytics_org_date;

-- 5) Finally, drop the table
DROP TABLE IF EXISTS member_analytics;



