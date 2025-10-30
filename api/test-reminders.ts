import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export default async function handler(req: any, res: any) {
  console.log('Manual test triggered at:', new Date().toISOString())
  
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Get current time
    const now = new Date()
    const currentHour = now.getHours()
    const currentMinute = now.getMinutes()
    const currentDay = now.getDay() || 7 // Convert Sunday (0) to 7
    
    console.log(`Checking for reminders at ${currentHour}:${currentMinute} on day ${currentDay}`)
    
    // Check what reminders exist
    const { data: allReminders, error: allError } = await supabase
      .from('notifications')
      .select('*')
      .eq('is_active', true)
    
    if (allError) {
      console.error('Error fetching all reminders:', allError)
      return res.status(500).json({ error: 'Failed to fetch reminders', details: allError })
    }
    
    console.log(`Found ${allReminders?.length || 0} total active reminders`)
    
    // Check for reminders that should trigger now
    const { data: dueReminders, error: dueError } = await supabase
      .from('notifications')
      .select('*')
      .eq('is_active', true)
      .eq('hour', currentHour)
      .eq('minute', currentMinute)
      .contains('days_of_week', [currentDay])
    
    if (dueError) {
      console.error('Error fetching due reminders:', dueError)
      return res.status(500).json({ error: 'Failed to fetch due reminders', details: dueError })
    }
    
    console.log(`Found ${dueReminders?.length || 0} reminders due now`)
    
    return res.status(200).json({
      success: true,
      currentTime: `${currentHour}:${currentMinute}`,
      currentDay,
      totalReminders: allReminders?.length || 0,
      dueReminders: dueReminders?.length || 0,
      allReminders: allReminders || [],
      dueReminders: dueReminders || []
    })
    
  } catch (error) {
    console.error('Error in test:', error)
    return res.status(500).json({ error: 'Internal server error', details: error.message })
  }
}











