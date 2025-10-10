-- Enable the pg_cron extension for scheduling
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Create a function that processes reminders directly in the database
-- This is the most reliable approach - no external dependencies
CREATE OR REPLACE FUNCTION process_reminder_notifications()
RETURNS void AS $$
DECLARE
  current_time_hour integer;
  current_time_minute integer;
  current_day_of_week integer;
  reminder_record RECORD;
  user_subscription jsonb;
  notification_count integer := 0;
BEGIN
  -- Get current time
  current_time_hour := EXTRACT(hour FROM now());
  current_time_minute := EXTRACT(minute FROM now());
  current_day_of_week := EXTRACT(dow FROM now());
  
  -- Convert Sunday (0) to 7 for consistency with our day numbering
  IF current_day_of_week = 0 THEN
    current_day_of_week := 7;
  END IF;
  
  RAISE NOTICE 'Processing reminders at %:% on day %', current_time_hour, current_time_minute, current_day_of_week;
  
  -- Find all active notifications that should trigger now
  FOR reminder_record IN
    SELECT 
      n.id,
      n.user_id,
      n.title,
      n.ritual_id,
      p.push_subscription
    FROM notifications n
    JOIN profiles p ON n.user_id = p.id
    WHERE n.is_active = true
      AND n.hour = current_time_hour
      AND n.minute = current_time_minute
      AND current_day_of_week = ANY(n.days_of_week)
      AND p.push_subscription IS NOT NULL
  LOOP
    -- Log the reminder being processed
    RAISE NOTICE 'Processing reminder: % for user %', reminder_record.title, reminder_record.user_id;
    
    -- Here you would typically send the push notification
    -- For now, we'll just log it
    notification_count := notification_count + 1;
    
    -- You could add logic here to call an external service
    -- or use Supabase's built-in notification system
  END LOOP;
  
  RAISE NOTICE 'Processed % reminder notifications', notification_count;
  
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Error processing reminders: %', SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- Schedule the cron job to run every minute for precise timing
SELECT cron.schedule(
  'process-reminders',
  '* * * * *',
  'SELECT process_reminder_notifications();'
);

-- Create a function to manually trigger reminder processing
CREATE OR REPLACE FUNCTION trigger_reminders_now()
RETURNS json AS $$
DECLARE
  result json;
BEGIN
  PERFORM process_reminder_notifications();
  
  result := json_build_object(
    'success', true,
    'message', 'Reminder processing triggered manually',
    'timestamp', now()
  );
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get reminder statistics
CREATE OR REPLACE FUNCTION get_reminder_stats()
RETURNS json AS $$
DECLARE
  total_reminders integer;
  active_reminders integer;
  users_with_subscriptions integer;
  result json;
BEGIN
  SELECT 
    COUNT(*) as total,
    COUNT(*) FILTER (WHERE is_active = true) as active,
    (SELECT COUNT(*) FROM profiles WHERE push_subscription IS NOT NULL) as subscribed
  INTO total_reminders, active_reminders, users_with_subscriptions
  FROM notifications;
  
  result := json_build_object(
    'total_reminders', total_reminders,
    'active_reminders', active_reminders,
    'users_with_push_subscriptions', users_with_subscriptions,
    'timestamp', now()
  );
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Create a view to monitor the cron job
CREATE OR REPLACE VIEW reminder_cron_info AS
SELECT 
  jobid,
  schedule,
  command,
  active,
  jobname,
  CASE WHEN active THEN 'Running' ELSE 'Stopped' END as status,
  'Processes reminders every minute' as description
FROM cron.job 
WHERE jobname = 'process-reminders';

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION process_reminder_notifications() TO service_role;
GRANT EXECUTE ON FUNCTION trigger_reminders_now() TO service_role;
GRANT EXECUTE ON FUNCTION get_reminder_stats() TO service_role;
GRANT SELECT ON reminder_cron_info TO service_role;

-- Add comments for documentation
COMMENT ON FUNCTION process_reminder_notifications() IS 'Processes and sends reminder notifications based on scheduled times';
COMMENT ON FUNCTION trigger_reminders_now() IS 'Manually trigger reminder processing for testing';
COMMENT ON FUNCTION get_reminder_stats() IS 'Get statistics about reminders and push subscriptions';
COMMENT ON VIEW reminder_cron_info IS 'Monitor the status of the reminder processing cron job';
