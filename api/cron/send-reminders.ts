import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export default async function handler(req: any, res: any) {
  console.log('Cron job triggered at:', new Date().toISOString())
  console.log('Request method:', req.method)
  
  // Only allow GET requests
  if (req.method !== 'GET') {
    console.log('Method not allowed:', req.method)
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    console.log('Environment check:')
    console.log('- SUPABASE_URL exists:', !!process.env.SUPABASE_URL)
    console.log('- SUPABASE_SERVICE_ROLE_KEY exists:', !!process.env.SUPABASE_SERVICE_ROLE_KEY)
    
    // Call the Supabase Edge Function
    console.log('Creating Supabase client...')
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    console.log('Invoking send-reminders edge function...')
    const { data, error } = await supabase.functions.invoke('send-reminders', {
      body: {}
    })

    if (error) {
      console.error('Error calling send-reminders function:', error)
      return res.status(500).json({ error: 'Failed to send reminders', details: error })
    }

    console.log('Reminders sent successfully:', data)
    return res.status(200).json({ 
      success: true, 
      message: 'Reminders processed',
      data 
    })

  } catch (error) {
    console.error('Error in cron job:', error)
    return res.status(500).json({ error: 'Internal server error', details: error.message })
  }
}
