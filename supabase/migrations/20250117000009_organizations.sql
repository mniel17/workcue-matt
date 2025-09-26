-- Create organizations table
CREATE TABLE organizations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL, -- 6 character organization code
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create organization_members table
CREATE TABLE organization_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'supervisor', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(organization_id, user_id)
);

-- Create index for faster lookups
CREATE INDEX idx_organizations_code ON organizations(code);
CREATE INDEX idx_organization_members_org_id ON organization_members(organization_id);
CREATE INDEX idx_organization_members_user_id ON organization_members(user_id);

-- Function to generate organization code
CREATE OR REPLACE FUNCTION generate_organization_code()
RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..6 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to create organization
CREATE OR REPLACE FUNCTION create_organization(org_name TEXT)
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
  
  -- Create organization
  INSERT INTO organizations (name, code, created_by)
  VALUES (org_name, org_code, auth.uid())
  RETURNING id INTO new_org_id;
  
  -- Add creator as admin
  INSERT INTO organization_members (organization_id, user_id, role)
  VALUES (new_org_id, auth.uid(), 'admin');
  
  RETURN QUERY SELECT new_org_id, org_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to join organization
CREATE OR REPLACE FUNCTION join_organization(org_code TEXT)
RETURNS TABLE(success BOOLEAN, message TEXT) AS $$
DECLARE
  org_id UUID;
BEGIN
  -- Find organization by code
  SELECT id INTO org_id FROM organizations WHERE code = org_code;
  
  IF org_id IS NULL THEN
    RETURN QUERY SELECT FALSE, 'Organization code not found';
    RETURN;
  END IF;
  
  -- Check if user is already a member
  IF EXISTS (SELECT 1 FROM organization_members WHERE organization_id = org_id AND user_id = auth.uid()) THEN
    RETURN QUERY SELECT FALSE, 'You are already a member of this organization';
    RETURN;
  END IF;
  
  -- Add user to organization
  INSERT INTO organization_members (organization_id, user_id, role)
  VALUES (org_id, auth.uid(), 'member');
  
  RETURN QUERY SELECT TRUE, 'Successfully joined organization';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get organization analytics
CREATE OR REPLACE FUNCTION get_organization_analytics(org_id UUID)
RETURNS TABLE(
  total_members BIGINT,
  active_members_7d BIGINT,
  total_transitions_7d BIGINT,
  avg_transitions_per_member NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(DISTINCT om.user_id) as total_members,
    COUNT(DISTINCT CASE WHEN t.completed_at >= NOW() - INTERVAL '7 days' THEN om.user_id END) as active_members_7d,
    COUNT(t.id) as total_transitions_7d,
    CASE 
      WHEN COUNT(DISTINCT om.user_id) > 0 
      THEN ROUND(COUNT(t.id)::NUMERIC / COUNT(DISTINCT om.user_id), 2)
      ELSE 0 
    END as avg_transitions_per_member
  FROM organization_members om
  LEFT JOIN transitions t ON t.user_id = om.user_id AND t.completed_at >= NOW() - INTERVAL '7 days'
  WHERE om.organization_id = org_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get member analytics
CREATE OR REPLACE FUNCTION get_member_analytics(org_id UUID, member_id UUID)
RETURNS TABLE(
  total_transitions BIGINT,
  transitions_7d BIGINT,
  last_activity TIMESTAMP WITH TIME ZONE,
  preferred_enter_ritual TEXT,
  preferred_exit_ritual TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(t.id) as total_transitions,
    COUNT(CASE WHEN t.completed_at >= NOW() - INTERVAL '7 days' THEN 1 END) as transitions_7d,
    MAX(t.completed_at) as last_activity,
    p.display_name as preferred_enter_ritual,
    p.display_name as preferred_exit_ritual
  FROM organization_members om
  LEFT JOIN transitions t ON t.user_id = om.user_id
  LEFT JOIN profiles p ON p.id = om.user_id
  WHERE om.organization_id = org_id AND om.user_id = member_id
  GROUP BY om.user_id, p.display_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;

-- Organizations policies
CREATE POLICY "Users can view organizations they belong to" ON organizations
  FOR SELECT USING (
    id IN (
      SELECT organization_id FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create organizations" ON organizations
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Organization admins can update their organization" ON organizations
  FOR UPDATE USING (
    id IN (
      SELECT organization_id FROM organization_members 
      WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor')
    )
  );

-- Organization members policies
CREATE POLICY "Users can view members of their organizations" ON organization_members
  FOR SELECT USING (
    organization_id IN (
      SELECT organization_id FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can join organizations" ON organization_members
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Organization admins can manage members" ON organization_members
  FOR ALL USING (
    organization_id IN (
      SELECT organization_id FROM organization_members 
      WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor')
    )
  );

-- Update profiles table to include organization info
ALTER TABLE profiles ADD COLUMN organization_id UUID REFERENCES organizations(id);
ALTER TABLE profiles ADD COLUMN organization_role TEXT DEFAULT 'member' CHECK (organization_role IN ('admin', 'supervisor', 'member'));

-- Create index for organization lookups
CREATE INDEX idx_profiles_organization_id ON profiles(organization_id);
