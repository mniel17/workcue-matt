import { supabase } from './supabase'
import { cacheKeys, preloadData } from './instantCache'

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
}

export function getSimplePreloader(path: string) {
  return simplePreloaders[path as keyof typeof simplePreloaders]
}
