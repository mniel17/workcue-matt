-- Enhanced organization analytics tracking
-- This migration adds detailed analytics capabilities for organizations

-- Create organization_analytics table for aggregated daily data
CREATE TABLE IF NOT EXISTS organization_analytics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_enter_transitions INTEGER DEFAULT 0,
  total_exit_transitions INTEGER DEFAULT 0,
  unique_active_members INTEGER DEFAULT 0,
  avg_ritual_duration_seconds INTEGER DEFAULT 0,
  most_popular_enter_ritual_id UUID REFERENCES rituals(id),
  most_popular_exit_ritual_id UUID REFERENCES rituals(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(organization_id, date)
);

-- Create member_analytics table for individual member tracking
CREATE TABLE IF NOT EXISTS member_analytics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  enter_transitions INTEGER DEFAULT 0,
  exit_transitions INTEGER DEFAULT 0,
  total_ritual_time_seconds INTEGER DEFAULT 0,
  enter_ritual_ids UUID[] DEFAULT '{}',
  exit_ritual_ids UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(organization_id, user_id, date)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_org_analytics_org_date ON organization_analytics(organization_id, date);
CREATE INDEX IF NOT EXISTS idx_member_analytics_org_user_date ON member_analytics(organization_id, user_id, date);
CREATE INDEX IF NOT EXISTS idx_member_analytics_org_date ON member_analytics(organization_id, date);

-- Function to update organization analytics for a specific date
CREATE OR REPLACE FUNCTION update_organization_analytics(org_id UUID, target_date DATE DEFAULT CURRENT_DATE)
RETURNS VOID AS $$
DECLARE
  enter_count INTEGER;
  exit_count INTEGER;
  active_members_count INTEGER;
  avg_duration INTEGER;
  popular_enter_ritual UUID;
  popular_exit_ritual UUID;
BEGIN
  -- Get transition counts for the date
  SELECT 
    COUNT(*) FILTER (WHERE t.kind = 'enter'),
    COUNT(*) FILTER (WHERE t.kind = 'exit'),
    COUNT(DISTINCT t.user_id),
    COALESCE(AVG(r.duration_seconds), 0)::INTEGER
  INTO enter_count, exit_count, active_members_count, avg_duration
  FROM transitions t
  LEFT JOIN rituals r ON t.ritual_id = r.id
  JOIN profiles p ON t.user_id = p.id
  WHERE p.organization_id = org_id
    AND DATE(t.completed_at) = target_date;

  -- Get most popular rituals for the date
  SELECT ritual_id INTO popular_enter_ritual
  FROM (
    SELECT t.ritual_id, COUNT(*) as count
    FROM transitions t
    JOIN profiles p ON t.user_id = p.id
    WHERE p.organization_id = org_id
      AND t.kind = 'enter'
      AND DATE(t.completed_at) = target_date
      AND t.ritual_id IS NOT NULL
    GROUP BY t.ritual_id
    ORDER BY count DESC
    LIMIT 1
  ) enter_rituals;

  SELECT ritual_id INTO popular_exit_ritual
  FROM (
    SELECT t.ritual_id, COUNT(*) as count
    FROM transitions t
    JOIN profiles p ON t.user_id = p.id
    WHERE p.organization_id = org_id
      AND t.kind = 'exit'
      AND DATE(t.completed_at) = target_date
      AND t.ritual_id IS NOT NULL
    GROUP BY t.ritual_id
    ORDER BY count DESC
    LIMIT 1
  ) exit_rituals;

  -- Insert or update organization analytics
  INSERT INTO organization_analytics (
    organization_id, date, total_enter_transitions, total_exit_transitions,
    unique_active_members, avg_ritual_duration_seconds,
    most_popular_enter_ritual_id, most_popular_exit_ritual_id
  ) VALUES (
    org_id, target_date, enter_count, exit_count,
    active_members_count, avg_duration,
    popular_enter_ritual, popular_exit_ritual
  )
  ON CONFLICT (organization_id, date)
  DO UPDATE SET
    total_enter_transitions = EXCLUDED.total_enter_transitions,
    total_exit_transitions = EXCLUDED.total_exit_transitions,
    unique_active_members = EXCLUDED.unique_active_members,
    avg_ritual_duration_seconds = EXCLUDED.avg_ritual_duration_seconds,
    most_popular_enter_ritual_id = EXCLUDED.most_popular_enter_ritual_id,
    most_popular_exit_ritual_id = EXCLUDED.most_popular_exit_ritual_id,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update member analytics for a specific date
CREATE OR REPLACE FUNCTION update_member_analytics(org_id UUID, user_id UUID, target_date DATE DEFAULT CURRENT_DATE)
RETURNS VOID AS $$
DECLARE
  enter_count INTEGER;
  exit_count INTEGER;
  total_time INTEGER;
  enter_rituals UUID[];
  exit_rituals UUID[];
BEGIN
  -- Get member's transition data for the date
  SELECT 
    COUNT(*) FILTER (WHERE t.kind = 'enter'),
    COUNT(*) FILTER (WHERE t.kind = 'exit'),
    COALESCE(SUM(r.duration_seconds), 0),
    ARRAY_AGG(DISTINCT t.ritual_id) FILTER (WHERE t.kind = 'enter' AND t.ritual_id IS NOT NULL),
    ARRAY_AGG(DISTINCT t.ritual_id) FILTER (WHERE t.kind = 'exit' AND t.ritual_id IS NOT NULL)
  INTO enter_count, exit_count, total_time, enter_rituals, exit_rituals
  FROM transitions t
  LEFT JOIN rituals r ON t.ritual_id = r.id
  WHERE t.user_id = update_member_analytics.user_id
    AND DATE(t.completed_at) = target_date;

  -- Insert or update member analytics
  INSERT INTO member_analytics (
    organization_id, user_id, date, enter_transitions, exit_transitions,
    total_ritual_time_seconds, enter_ritual_ids, exit_ritual_ids
  ) VALUES (
    org_id, update_member_analytics.user_id, target_date, enter_count, exit_count,
    total_time, COALESCE(enter_rituals, '{}'), COALESCE(exit_rituals, '{}')
  )
  ON CONFLICT (organization_id, user_id, date)
  DO UPDATE SET
    enter_transitions = EXCLUDED.enter_transitions,
    exit_transitions = EXCLUDED.exit_transitions,
    total_ritual_time_seconds = EXCLUDED.total_ritual_time_seconds,
    enter_ritual_ids = EXCLUDED.enter_ritual_ids,
    exit_ritual_ids = EXCLUDED.exit_ritual_ids,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get basic organization analytics (for backward compatibility)
DROP FUNCTION IF EXISTS get_organization_analytics(UUID);
CREATE OR REPLACE FUNCTION get_organization_analytics(org_id UUID)
RETURNS TABLE(
  total_members INTEGER,
  active_members_7d INTEGER,
  total_transitions_7d INTEGER,
  avg_transitions_per_member NUMERIC
) AS $$
DECLARE
  start_date DATE := CURRENT_DATE - INTERVAL '7 days';
  end_date DATE := CURRENT_DATE;
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*)::INTEGER FROM profiles WHERE organization_id = org_id) as total_members,
    (SELECT COUNT(DISTINCT t.user_id)::INTEGER 
     FROM transitions t 
     JOIN profiles p ON t.user_id = p.id 
     WHERE p.organization_id = org_id 
       AND DATE(t.completed_at) BETWEEN start_date AND end_date) as active_members_7d,
    (SELECT COUNT(*)::INTEGER 
     FROM transitions t 
     JOIN profiles p ON t.user_id = p.id 
     WHERE p.organization_id = org_id 
       AND DATE(t.completed_at) BETWEEN start_date AND end_date) as total_transitions_7d,
    (SELECT CASE 
       WHEN COUNT(DISTINCT t.user_id) > 0 
       THEN ROUND(COUNT(*)::NUMERIC / COUNT(DISTINCT t.user_id), 2)
       ELSE 0 
     END
     FROM transitions t 
     JOIN profiles p ON t.user_id = p.id 
     WHERE p.organization_id = org_id 
       AND DATE(t.completed_at) BETWEEN start_date AND end_date) as avg_transitions_per_member;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get organization analytics for a date range
CREATE OR REPLACE FUNCTION get_organization_analytics_range(
  org_id UUID,
  start_date DATE,
  end_date DATE
)
RETURNS TABLE(
  date DATE,
  total_enter_transitions INTEGER,
  total_exit_transitions INTEGER,
  unique_active_members INTEGER,
  avg_ritual_duration_seconds INTEGER,
  most_popular_enter_ritual_title TEXT,
  most_popular_exit_ritual_title TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    oa.date,
    oa.total_enter_transitions,
    oa.total_exit_transitions,
    oa.unique_active_members,
    oa.avg_ritual_duration_seconds,
    re.title as most_popular_enter_ritual_title,
    rx.title as most_popular_exit_ritual_title
  FROM organization_analytics oa
  LEFT JOIN rituals re ON oa.most_popular_enter_ritual_id = re.id
  LEFT JOIN rituals rx ON oa.most_popular_exit_ritual_id = rx.id
  WHERE oa.organization_id = org_id
    AND oa.date BETWEEN start_date AND end_date
  ORDER BY oa.date DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get member analytics for a date range
CREATE OR REPLACE FUNCTION get_member_analytics_range(
  org_id UUID,
  start_date DATE,
  end_date DATE
)
RETURNS TABLE(
  user_id UUID,
  display_name TEXT,
  date DATE,
  enter_transitions INTEGER,
  exit_transitions INTEGER,
  total_ritual_time_seconds INTEGER,
  enter_ritual_titles TEXT[],
  exit_ritual_titles TEXT[]
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ma.user_id,
    p.display_name,
    ma.date,
    ma.enter_transitions,
    ma.exit_transitions,
    ma.total_ritual_time_seconds,
    ARRAY(
      SELECT r.title 
      FROM unnest(ma.enter_ritual_ids) as ritual_id
      JOIN rituals r ON r.id = ritual_id
    ) as enter_ritual_titles,
    ARRAY(
      SELECT r.title 
      FROM unnest(ma.exit_ritual_ids) as ritual_id
      JOIN rituals r ON r.id = ritual_id
    ) as exit_ritual_titles
  FROM member_analytics ma
  JOIN profiles p ON ma.user_id = p.id
  WHERE ma.organization_id = org_id
    AND ma.date BETWEEN start_date AND end_date
  ORDER BY ma.date DESC, p.display_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get ritual usage statistics for an organization
CREATE OR REPLACE FUNCTION get_organization_ritual_stats(
  org_id UUID,
  start_date DATE,
  end_date DATE
)
RETURNS TABLE(
  ritual_id UUID,
  ritual_title TEXT,
  ritual_kind TEXT,
  usage_count INTEGER,
  unique_users INTEGER,
  avg_duration_seconds INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.id as ritual_id,
    r.title as ritual_title,
    r.kind as ritual_kind,
    COUNT(t.id) as usage_count,
    COUNT(DISTINCT t.user_id) as unique_users,
    COALESCE(AVG(r.duration_seconds), 0)::INTEGER as avg_duration_seconds
  FROM rituals r
  JOIN transitions t ON r.id = t.ritual_id
  JOIN profiles p ON t.user_id = p.id
  WHERE p.organization_id = org_id
    AND DATE(t.completed_at) BETWEEN start_date AND end_date
  GROUP BY r.id, r.title, r.kind, r.duration_seconds
  ORDER BY usage_count DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Note: Analytics are now calculated on-demand using direct queries
-- No triggers needed since we're using frontend queries instead of RPC functions

-- RLS policies for analytics tables
ALTER TABLE organization_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_analytics ENABLE ROW LEVEL SECURITY;

-- Organization analytics policies
CREATE POLICY "Organization members can view analytics" ON organization_analytics
  FOR SELECT USING (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND organization_id IS NOT NULL
    )
  );

-- Member analytics policies
CREATE POLICY "Organization members can view member analytics" ON member_analytics
  FOR SELECT USING (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND organization_id IS NOT NULL
    )
  );

-- Grant necessary permissions
GRANT SELECT ON organization_analytics TO authenticated;
GRANT SELECT ON member_analytics TO authenticated;
GRANT EXECUTE ON FUNCTION update_organization_analytics TO authenticated;
GRANT EXECUTE ON FUNCTION update_member_analytics TO authenticated;
GRANT EXECUTE ON FUNCTION get_organization_analytics TO authenticated;
GRANT EXECUTE ON FUNCTION get_organization_analytics_range TO authenticated;
GRANT EXECUTE ON FUNCTION get_member_analytics_range TO authenticated;
GRANT EXECUTE ON FUNCTION get_organization_ritual_stats TO authenticated;
