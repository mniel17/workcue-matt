-- Add debugging functions for the cron system

-- Function to get cron job information
CREATE OR REPLACE FUNCTION get_cron_jobs()
RETURNS TABLE (
  jobid bigint,
  schedule text,
  command text,
  nodename text,
  nodeport integer,
  database text,
  username text,
  active boolean,
  jobname text
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.jobid,
    c.schedule,
    c.command,
    c.nodename,
    c.nodeport,
    c.database,
    c.username,
    c.active,
    c.jobname
  FROM cron.job c
  WHERE c.jobname = 'process-reminders';
END;
$$ LANGUAGE plpgsql;

-- Function to check if there are any due reminders right now
CREATE OR REPLACE FUNCTION check_due_reminders_now()
RETURNS TABLE (
  notification_id text,
  user_id text,
  title text,
  hour integer,
  minute integer,
  days_of_week integer[],
  has_push_subscription boolean
) AS $$
DECLARE
  current_time_hour integer;
  current_time_minute integer;
  current_day_of_week integer;
BEGIN
  -- Get current time
  current_time_hour := EXTRACT(hour FROM now());
  current_time_minute := EXTRACT(minute FROM now());
  current_day_of_week := EXTRACT(dow FROM now());
  
  -- Convert Sunday (0) to 7 for consistency with our day numbering
  IF current_day_of_week = 0 THEN
    current_day_of_week := 7;
  END IF;
  
  RAISE NOTICE 'Checking for reminders at %:% on day %', current_time_hour, current_time_minute, current_day_of_week;
  
  RETURN QUERY
  SELECT 
    n.id as notification_id,
    n.user_id,
    n.title,
    n.hour,
    n.minute,
    n.days_of_week,
    (p.push_subscription IS NOT NULL) as has_push_subscription
  FROM notifications n
  LEFT JOIN profiles p ON n.user_id = p.id
  WHERE n.is_active = true
    AND n.hour = current_time_hour
    AND n.minute = current_time_minute
    AND current_day_of_week = ANY(n.days_of_week);
END;
$$ LANGUAGE plpgsql;

-- Function to manually test the cron logic
CREATE OR REPLACE FUNCTION test_cron_logic()
RETURNS json AS $$
DECLARE
  current_time_hour integer;
  current_time_minute integer;
  current_day_of_week integer;
  due_count integer;
  result json;
BEGIN
  -- Get current time
  current_time_hour := EXTRACT(hour FROM now());
  current_time_minute := EXTRACT(minute FROM now());
  current_day_of_week := EXTRACT(dow FROM now());
  
  -- Convert Sunday (0) to 7 for consistency with our day numbering
  IF current_day_of_week = 0 THEN
    current_day_of_week := 7;
  END IF;
  
  -- Count due reminders
  SELECT COUNT(*)
  INTO due_count
  FROM notifications n
  JOIN profiles p ON n.user_id = p.id
  WHERE n.is_active = true
    AND n.hour = current_time_hour
    AND n.minute = current_time_minute
    AND current_day_of_week = ANY(n.days_of_week)
    AND p.push_subscription IS NOT NULL;
  
  result := json_build_object(
    'current_time', json_build_object(
      'hour', current_time_hour,
      'minute', current_time_minute,
      'day_of_week', current_day_of_week
    ),
    'due_reminders_count', due_count,
    'should_call_edge_function', due_count > 0,
    'timestamp', now()
  );
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_cron_jobs() TO service_role;
GRANT EXECUTE ON FUNCTION check_due_reminders_now() TO service_role;
GRANT EXECUTE ON FUNCTION test_cron_logic() TO service_role;

-- Add comments
COMMENT ON FUNCTION get_cron_jobs() IS 'Get information about the reminder processing cron job';
COMMENT ON FUNCTION check_due_reminders_now() IS 'Check what reminders are due right now';
COMMENT ON FUNCTION test_cron_logic() IS 'Test the cron logic without actually processing reminders';


