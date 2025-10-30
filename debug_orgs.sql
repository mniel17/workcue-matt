-- Debug query to check organization data
-- Run this in Supabase SQL editor to see what's in the database

-- Check your profile
SELECT 'Your Profile:' as debug_info;
SELECT id, role, organization_id, organization_role, display_name
FROM profiles 
WHERE id = auth.uid();

-- Check organizations you created
SELECT 'Organizations you created:' as debug_info;
SELECT id, name, code, created_by, supervisor_id, created_at
FROM organizations 
WHERE created_by = auth.uid()
ORDER BY created_at DESC;

-- Check all organizations (to see if any exist)
SELECT 'All organizations in system:' as debug_info;
SELECT id, name, code, created_by, supervisor_id, created_at
FROM organizations 
ORDER BY created_at DESC
LIMIT 10;









