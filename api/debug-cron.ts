import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export default async function handler(req: any, res: any) {
  console.log('=== CRON DEBUG START ===')
  console.log('Time:', new Date().toISOString())
  
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // 1. Check if cron job exists and is active
    console.log('1. Checking cron job status...')
    const { data: cronJobs, error: cronError } = await supabase
      .rpc('get_cron_jobs')
      .catch(async () => {
        // Fallback: try to query cron.job directly
        return await supabase
          .from('cron.job')
          .select('*')
          .eq('jobname', 'process-reminders')
      })
    
    console.log('Cron jobs result:', { cronJobs, cronError })
    
    // 2. Check current time and what reminders should be due
    const now = new Date()
    const currentHour = now.getHours()
    const currentMinute = now.getMinutes()
    const currentDay = now.getDay() || 7
    
    console.log('2. Current time:', { currentHour, currentMinute, currentDay })
    
    // 3. Check what reminders exist
    console.log('3. Checking all active reminders...')
    const { data: allReminders, error: allError } = await supabase
      .from('notifications')
      .select('*')
      .eq('is_active', true)
    
    console.log('All active reminders:', allReminders?.length || 0)
    if (allReminders && allReminders.length > 0) {
      console.log('Sample reminder:', allReminders[0])
    }
    
    // 4. Check what reminders are due NOW
    console.log('4. Checking due reminders...')
    const { data: dueReminders, error: dueError } = await supabase
      .from('notifications')
      .select(`
        *,
        profiles!inner(push_subscription)
      `)
      .eq('is_active', true)
      .eq('hour', currentHour)
      .eq('minute', currentMinute)
      .contains('days_of_week', [currentDay])
      .not('profiles.push_subscription', 'is', null)
    
    console.log('Due reminders:', dueReminders?.length || 0)
    if (dueReminders && dueReminders.length > 0) {
      console.log('Due reminder details:', dueReminders[0])
    }
    
    // 5. Test the edge function call directly
    console.log('5. Testing edge function call directly...')
    const { data: edgeTestResult, error: edgeTestError } = await supabase
      .rpc('test_edge_function_call')
    
    console.log('Edge function test result:', { edgeTestResult, edgeTestError })
    
    // 6. Test the cron function manually
    console.log('6. Testing cron function manually...')
    const { data: manualResult, error: manualError } = await supabase
      .rpc('process_reminder_notifications')
    
    console.log('Manual cron result:', { manualResult, manualError })
    
    // 7. Check cron status
    console.log('7. Checking cron status...')
    const { data: cronStatus, error: cronStatusError } = await supabase
      .rpc('check_cron_status')
    
    console.log('Cron status:', { cronStatus, cronStatusError })
    
    console.log('=== CRON DEBUG END ===')
    
    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      currentTime: { currentHour, currentMinute, currentDay },
      cronJobs: cronJobs || [],
      allReminders: allReminders?.length || 0,
      dueReminders: dueReminders?.length || 0,
      edgeTestResult: edgeTestResult,
      manualCronResult: manualResult,
      cronStatus: cronStatus,
      errors: {
        cronError,
        allError,
        dueError,
        edgeTestError,
        manualError,
        cronStatusError
      }
    })
    
  } catch (error) {
    console.error('Debug error:', error)
    return res.status(500).json({ 
      error: 'Debug failed', 
      details: error.message 
    })
  }
}
