import { supabase } from './supabase'
import { instantCache, cacheKeys, preloadData } from './instantCache'

// Simple preloaders that actually work
export const simplePreloaders = {
  '/app/home': async (userId?: string) => {
    if (!userId) return

    // Preload profile
    await preloadData(cacheKeys.profile(userId), async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (error) throw error
      return data
    })

    // Preload rituals
    await preloadData(cacheKeys.rituals, async () => {
      const { data, error } = await supabase
        .from('rituals')
        .select('*')
        .or('is_default.eq.true,owner_id.not.is.null')
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    })

    console.log('Preloaded home page data')
  },

  '/app/rituals': async (userId?: string) => {
    if (!userId) return

    // Preload rituals (same as home)
    await preloadData(cacheKeys.rituals, async () => {
      const { data, error } = await supabase
        .from('rituals')
        .select('*')
        .or('is_default.eq.true,owner_id.not.is.null')
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    })

    console.log('Preloaded rituals page data')
  },

  '/app/notify': async (userId?: string) => {
    if (!userId) return

    // Preload notifications
    await preloadData(cacheKeys.notifications(userId), async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    })

    console.log('Preloaded notifications page data')
  },

  '/app/about': async () => {
    // About page is static
    console.log('About page is static')
  },

  '/app/admin': async (userId?: string) => {
    if (!userId) return

    // Preload profile
    await preloadData(cacheKeys.profile(userId), async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (error) throw error
      return data
    })

    // Preload admin data
    await preloadData(cacheKeys.adminData(userId), async () => {
      const [usersResult, ritualsResult, transitionsResult] = await Promise.all([
        supabase.from('profiles').select('id, role, created_at'),
        supabase.from('rituals').select('id, owner_id, is_default, created_at'),
        supabase.from('transitions').select('id, user_id, created_at')
      ])

      return {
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
    })

    console.log('Preloaded admin page data')
  }
  ,
  '/app/organization': async (userId?: string) => {
    if (!userId) return

    // Preload organizations list
    await preloadData(cacheKeys.organizations, async () => {
      const { data: userRes } = await supabase.auth.getUser()
      if (!userRes.user) return []

      // Fetch profile to know role and current organization
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, organization_id')
        .eq('id', userRes.user.id)
        .single()

      // Load all orgs and filter client-side to match db.getOrganizations
      const { data: allOrgs } = await supabase
        .from('organizations')
        .select('*')
        .order('created_at', { ascending: false })

      const orgs = allOrgs || []

      if (profile?.role === 'org_owner') {
        return orgs.filter(org => org.created_by === userRes.user.id)
      }

      if (profile?.organization_id) {
        return orgs.filter(org => org.id === profile.organization_id)
      }

      return []
    })

    // If there is at least one org, warm members and analytics caches for the first
    const organizations = instantCache.get<any[]>(cacheKeys.organizations)
    const firstOrg = Array.isArray(organizations) && organizations.length > 0 ? organizations[0] : null
    if (firstOrg?.id) {
      await preloadData(cacheKeys.organizationMembers(firstOrg.id), async () => {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, display_name, role, organization_role, created_at')
          .eq('organization_id', firstOrg.id)
          .order('created_at', { ascending: false })
        if (error) throw error
        return (data || []).map(profile => ({
          user_id: profile.id,
          display_name: profile.display_name,
          role: profile.role,
          organization_role: profile.organization_role,
          joined_at: profile.created_at
        }))
      })

      await preloadData(cacheKeys.organizationAnalytics(firstOrg.id), async () => {
        // Minimal quick stats for last 7 days to match Organization quick overview
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        const startDate = sevenDaysAgo.toISOString().split('T')[0]

        const { data: members } = await supabase
          .from('profiles')
          .select('id')
          .eq('organization_id', firstOrg.id)

        if (!members || members.length === 0) {
          return {
            total_members: 0,
            active_members_7d: 0,
            total_transitions_7d: 0,
            avg_transitions_per_member: 0
          }
        }

        const memberIds = members.map(m => m.id)
        const { data: transitions } = await supabase
          .from('transitions')
          .select('user_id, completed_at')
          .in('user_id', memberIds)
          .gte('completed_at', `${startDate}T00:00:00`)

        const totalTransitions7d = transitions?.length || 0
        const activeMembers7d = new Set(transitions?.map(t => t.user_id) || []).size
        const avgTransitionsPerMember = activeMembers7d > 0 ? Math.round((totalTransitions7d / activeMembers7d) * 100) / 100 : 0

        // Also need total members count
        const { count: totalMembers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', firstOrg.id)

        return {
          total_members: totalMembers || 0,
          active_members_7d: activeMembers7d,
          total_transitions_7d: totalTransitions7d,
          avg_transitions_per_member: avgTransitionsPerMember
        }
      })
    }

    console.log('Preloaded organization page data')
  }
}

export function getSimplePreloader(path: string) {
  return simplePreloaders[path as keyof typeof simplePreloaders]
}
