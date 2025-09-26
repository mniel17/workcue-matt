#!/usr/bin/env node

/**
 * Seed script to create an admin user
 * Run with: node scripts/seed-admin.js
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Load environment variables
config({ path: '.env.local' })

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables:')
  console.error('- VITE_SUPABASE_URL')
  console.error('- SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function createAdminUser() {
  const email = process.argv[2] || 'admin@workcue.app'
  const password = process.argv[3] || 'admin123456'
  const displayName = process.argv[4] || 'Admin User'

  try {
    console.log('Creating admin user...')
    
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        display_name: displayName
      }
    })

    if (authError) {
      console.error('Error creating auth user:', authError.message)
      return
    }

    console.log('Auth user created:', authData.user.id)

    // Update profile to admin role
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ role: 'admin', display_name: displayName })
      .eq('id', authData.user.id)

    if (profileError) {
      console.error('Error updating profile:', profileError.message)
      return
    }

    console.log('✅ Admin user created successfully!')
    console.log('Email:', email)
    console.log('Password:', password)
    console.log('User ID:', authData.user.id)
    console.log('\nYou can now log in to the admin dashboard.')

  } catch (error) {
    console.error('Unexpected error:', error.message)
  }
}

createAdminUser()

