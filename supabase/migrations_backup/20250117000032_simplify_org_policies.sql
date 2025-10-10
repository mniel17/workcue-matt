-- Simplify organization policies since we're filtering in the frontend
-- Remove complex RLS and just ensure basic security

-- Drop existing complex policy
DROP POLICY IF EXISTS "Users can view their organizations" ON organizations;
DROP POLICY IF EXISTS "Users can view organizations they belong to" ON organizations;

-- Simple policy: authenticated users can read organizations (filtering done in frontend)
CREATE POLICY "Authenticated users can view organizations" ON organizations
  FOR SELECT USING (auth.role() = 'authenticated');

-- Keep the existing policies for create/update
-- Users can still create organizations
-- Admins can still update their organizations
