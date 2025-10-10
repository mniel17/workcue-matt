-- Remove all the complex RLS policies that are breaking organization visibility
-- Go back to simple, permissive policies

-- Drop all existing organization policies
DROP POLICY IF EXISTS "Users can view their organizations" ON organizations;
DROP POLICY IF EXISTS "Users can view organizations they belong to" ON organizations;
DROP POLICY IF EXISTS "Authenticated users can view organizations" ON organizations;
DROP POLICY IF EXISTS "Organization admins can update their organization" ON organizations;

-- Create simple policies
-- Any authenticated user can read organizations (we'll filter in the frontend)
CREATE POLICY "Anyone can read organizations" ON organizations
  FOR SELECT USING (auth.role() = 'authenticated');

-- Users can create organizations
CREATE POLICY "Users can create organizations" ON organizations
  FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Users can update organizations they created
CREATE POLICY "Users can update their organizations" ON organizations
  FOR UPDATE USING (created_by = auth.uid());

-- Users can delete organizations they created  
CREATE POLICY "Users can delete their organizations" ON organizations
  FOR DELETE USING (created_by = auth.uid());
