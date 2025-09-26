-- Remove problematic analytics triggers and functions
-- This migration removes the trigger that was causing the ambiguous column reference error

-- Drop the trigger first
DROP TRIGGER IF EXISTS transitions_analytics_trigger ON transitions;

-- Drop the trigger function
DROP FUNCTION IF EXISTS trigger_update_analytics();

-- Drop the analytics update functions that were causing issues
DROP FUNCTION IF EXISTS update_organization_analytics(UUID, DATE);
DROP FUNCTION IF EXISTS update_member_analytics(UUID, UUID, DATE);

-- Note: We're keeping the analytics tables and the query functions
-- since we're using direct frontend queries instead of triggers


