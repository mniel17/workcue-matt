import { supabase } from './supabase'

// Preload functions that actually load and cache data
export const dataPreloaders = {
  '/app/home': async (userId?: string) => {
    if (!userId) return
    
    try {
      console.log('Preloading home page data...')
      
      // Preload profile data first
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (!profileError && profile) {
        localStorage.setItem('profile', JSON.stringify(profile))
      }

      // Preload rituals data
      const { data: rituals, error } = await supabase
        .from('rituals')
        .select('*')
        .or(`is_default.eq.true,owner_id.eq.${userId}`)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error preloading rituals:', error)
        return
      }

      // Cache the data
      const cacheKey = 'rituals'
      localStorage.setItem(cacheKey, JSON.stringify(rituals || []))
      
      console.log(`Preloaded ${rituals?.length || 0} rituals for home page`)
    } catch (error) {
      console.error('Failed to preload home page data:', error)
    }
  },

  '/app/rituals': async (userId?: string) => {
    if (!userId) return
    
    try {
      console.log('Preloading rituals page data...')
      
      // Preload rituals data (same as home)
      const { data: rituals, error } = await supabase
        .from('rituals')
        .select('*')
        .or(`is_default.eq.true,owner_id.eq.${userId}`)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error preloading rituals:', error)
        return
      }

      // Cache the data
      const cacheKey = 'rituals'
      localStorage.setItem(cacheKey, JSON.stringify(rituals || []))
      
      console.log(`Preloaded ${rituals?.length || 0} rituals for rituals page`)
    } catch (error) {
      console.error('Failed to preload rituals page data:', error)
    }
  },

  '/app/notify': async (userId?: string) => {
    if (!userId) return
    
    try {
      console.log('Preloading notifications page data...')
      
      // Preload notifications data
      const { data: notifications, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error preloading notifications:', error)
        return
      }

      // Cache the data
      const cacheKey = `notifications_${userId}`
      localStorage.setItem(cacheKey, JSON.stringify(notifications || []))
      
      console.log(`Preloaded ${notifications?.length || 0} notifications`)
    } catch (error) {
      console.error('Failed to preload notifications page data:', error)
    }
  },

  '/app/about': async () => {
    // About page is static, no preloading needed
    console.log('About page is static, no preloading needed')
  },

  '/app/admin': async (userId?: string) => {
    if (!userId) return
    
    try {
      console.log('Preloading admin page data...')
      
      // Preload profile data first
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (!profileError && profile) {
        localStorage.setItem('profile', JSON.stringify(profile))
      }
      
      // Preload admin metrics data
      const [usersResult, ritualsResult, transitionsResult] = await Promise.all([
        supabase.from('profiles').select('id, role, created_at'),
        supabase.from('rituals').select('id, owner_id, is_default, created_at'),
        supabase.from('transitions').select('id, user_id, created_at')
      ])

      const adminData = {
        totalUsers: usersResult.data?.length || 0,
        totalRituals: ritualsResult.data?.length || 0,
        totalTransitions: transitionsResult.data?.length || 0,
        usersByRole: usersResult.data?.reduce((acc, user) => {
          acc[user.role] = (acc[user.role] || 0) + 1
          return acc
        }, {} as Record<string, number>) || {},
        recentUsers: usersResult.data?.slice(0, 5) || [],
        recentRituals: ritualsResult.data?.slice(0, 5) || []
      }

      // Cache the data
      const cacheKey = `admin_data_${userId}`
      localStorage.setItem(cacheKey, JSON.stringify(adminData))
      
      console.log('Preloaded admin data')
    } catch (error) {
      console.error('Failed to preload admin page data:', error)
    }
  },
  '/app/organization': async (userId?: string) => {
    if (!userId) return
    try {
      console.log('Preloading organization page data...')

      // Load profile to know role and org id
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, organization_id')
        .eq('id', userId)
        .single()

      // Load organizations
      const { data: allOrgs } = await supabase
        .from('organizations')
        .select('*')
        .order('created_at', { ascending: false })

      const orgs = allOrgs || []
      let filtered: any[] = []
      if (profile?.role === 'org_owner') {
        filtered = orgs.filter(org => org.created_by === userId)
      } else if (profile?.organization_id) {
        filtered = orgs.filter(org => org.id === profile.organization_id)
      }

      localStorage.setItem('organizations', JSON.stringify(filtered))

      // Warm quick analytics for first org
      const firstOrg = filtered[0]
      if (firstOrg?.id) {
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        const startDate = sevenDaysAgo.toISOString().split('T')[0]

        const { data: members } = await supabase
          .from('profiles')
          .select('id')
          .eq('organization_id', firstOrg.id)

        if (members && members.length > 0) {
          const memberIds = members.map(m => m.id)
          const { data: transitions } = await supabase
            .from('transitions')
            .select('user_id, completed_at')
            .in('user_id', memberIds)
            .gte('completed_at', `${startDate}T00:00:00`)

          const totalTransitions7d = transitions?.length || 0
          const activeMembers7d = new Set(transitions?.map(t => t.user_id) || []).size
          const avgTransitionsPerMember = activeMembers7d > 0 ? Math.round((totalTransitions7d / activeMembers7d) * 100) / 100 : 0

          const { count: totalMembers } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .eq('organization_id', firstOrg.id)

          localStorage.setItem(`org_analytics_${firstOrg.id}`, JSON.stringify({
            total_members: totalMembers || 0,
            active_members_7d: activeMembers7d,
            total_transitions_7d: totalTransitions7d,
            avg_transitions_per_member: avgTransitionsPerMember
          }))
        }
      }

      console.log('Preloaded organization page data')
    } catch (error) {
      console.error('Failed to preload organization page data:', error)
    }
  }
}

// Helper function to get preloader for a route
export function getDataPreloader(path: string) {
  return dataPreloaders[path as keyof typeof dataPreloaders]
}
