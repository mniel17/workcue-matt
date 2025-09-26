-- Remove the problematic organization_members table and its policies
-- This will fix the infinite recursion issue

-- Drop all policies that depend on organization_members first
DROP POLICY IF EXISTS "Users can view members of their organizations" ON organization_members;
DROP POLICY IF EXISTS "Users can join organizations" ON organization_members;
DROP POLICY IF EXISTS "Organization admins can manage members" ON organization_members;
DROP POLICY IF EXISTS "Organization admins can update their organization" ON organizations;
DROP POLICY IF EXISTS "Users can view organizations they belong to" ON organizations;

-- Drop the organization_members table
DROP TABLE IF EXISTS organization_members;

-- Update organization policies to be simpler (no more recursion)

-- Create simple policy for organizations
CREATE POLICY "Users can view organizations they belong to" ON organizations
  FOR SELECT USING (
    id IN (
      SELECT organization_id FROM public.profiles 
      WHERE id = auth.uid() AND organization_id IS NOT NULL
    )
  );

-- Allow organization admins to update their organization
CREATE POLICY "Organization admins can update their organization" ON organizations
  FOR UPDATE USING (
    id IN (
      SELECT organization_id FROM public.profiles 
      WHERE id = auth.uid() 
      AND organization_id IS NOT NULL
      AND role IN ('admin', 'org_owner')
    )
  );
