-- Add simple test functions for the cron system

-- Simple function to test calling the edge function
CREATE OR REPLACE FUNCTION test_edge_function_call()
RETURNS json AS $$
DECLARE
  edge_function_url text;
  service_role_key text;
  response jsonb;
  result json;
BEGIN
  RAISE NOTICE 'Testing edge function call at %', now();
  
  -- Get the edge function URL and service role key
  edge_function_url := current_setting('app.settings.supabase_url', true) || '/functions/v1/send-reminders';
  service_role_key := current_setting('app.settings.service_role_key', true);
  
  RAISE NOTICE 'Edge function URL: %', edge_function_url;
  RAISE NOTICE 'Service role key exists: %', (service_role_key IS NOT NULL);
  
  -- Call the edge function
  BEGIN
    SELECT net.http_post(
      url := edge_function_url,
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || service_role_key
      ),
      body := '{}'::jsonb
    ) INTO response;
    
    RAISE NOTICE 'Edge function response: %', response;
    
    result := json_build_object(
      'success', true,
      'response', response,
      'timestamp', now()
    );
    
  EXCEPTION
    WHEN OTHERS THEN
      RAISE WARNING 'Failed to call edge function: %', SQLERRM;
      
      result := json_build_object(
        'success', false,
        'error', SQLERRM,
        'timestamp', now()
      );
  END;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to check if the cron job is running
CREATE OR REPLACE FUNCTION check_cron_status()
RETURNS json AS $$
DECLARE
  cron_jobs json;
  result json;
BEGIN
  -- Get cron job information
  SELECT json_agg(
    json_build_object(
      'jobid', jobid,
      'schedule', schedule,
      'command', command,
      'active', active,
      'jobname', jobname
    )
  )
  INTO cron_jobs
  FROM cron.job
  WHERE jobname = 'process-reminders';
  
  result := json_build_object(
    'cron_jobs', COALESCE(cron_jobs, '[]'::json),
    'timestamp', now()
  );
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT EXECUTE ON FUNCTION test_edge_function_call() TO service_role;
GRANT EXECUTE ON FUNCTION check_cron_status() TO service_role;

-- Add comments
COMMENT ON FUNCTION test_edge_function_call() IS 'Test calling the edge function directly';
COMMENT ON FUNCTION check_cron_status() IS 'Check the status of the cron job';


