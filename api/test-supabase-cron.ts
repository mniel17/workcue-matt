import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export default async function handler(req: any, res: any) {
  console.log('Testing Supabase cron at:', new Date().toISOString())
  
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Test 1: Check if cron job is running
    console.log('Checking cron job status...')
    const { data: cronJobs, error: cronError } = await supabase
      .from('cron.job')
      .select('*')
      .eq('jobname', 'process-reminders')
    
    if (cronError) {
      console.error('Error checking cron jobs:', cronError)
    } else {
      console.log('Cron jobs found:', cronJobs?.length || 0)
    }
    
    // Test 2: Check reminder stats
    console.log('Getting reminder stats...')
    const { data: stats, error: statsError } = await supabase
      .rpc('get_reminder_stats')
    
    if (statsError) {
      console.error('Error getting stats:', statsError)
    } else {
      console.log('Reminder stats:', stats)
    }
    
    // Test 3: Manually trigger reminder processing
    console.log('Manually triggering reminder processing...')
    const { data: triggerResult, error: triggerError } = await supabase
      .rpc('trigger_reminders_now')
    
    if (triggerError) {
      console.error('Error triggering reminders:', triggerError)
    } else {
      console.log('Trigger result:', triggerResult)
    }
    
    // Test 4: Check current reminders
    console.log('Checking current reminders...')
    const now = new Date()
    const currentHour = now.getHours()
    const currentMinute = now.getMinutes()
    const currentDay = now.getDay() || 7
    
    const { data: dueReminders, error: remindersError } = await supabase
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
    
    if (remindersError) {
      console.error('Error checking due reminders:', remindersError)
    } else {
      console.log(`Found ${dueReminders?.length || 0} due reminders`)
    }
    
    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      cronJobs: cronJobs || [],
      stats: stats || null,
      triggerResult: triggerResult || null,
      dueReminders: dueReminders || [],
      currentTime: {
        hour: currentHour,
        minute: currentMinute,
        day: currentDay
      }
    })
    
  } catch (error) {
    console.error('Error in test:', error)
    return res.status(500).json({ 
      error: 'Internal server error', 
      details: error.message 
    })
  }
}











