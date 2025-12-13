import { createClient } from '@supabase/supabase-js'
import { utcToLocalDate, createDateRange } from './utils'
import type { Profile, Ritual, Transition, Notification, OrganizationAnalytics, MemberAnalytics, OrganizationAnalyticsDaily, MemberAnalyticsDaily, RitualUsageStats, UserDashboardStats, UserStreak } from '@/types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  const missing = []
  if (!supabaseUrl) missing.push('VITE_SUPABASE_URL')
  if (!supabaseAnonKey) missing.push('VITE_SUPABASE_ANON_KEY')
  
  throw new Error(
    `Missing required environment variables: ${missing.join(', ')}\n` +
    'Please check your .env file or environment configuration.\n' +
    'See .env.example for required variables.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Database helper functions
export const db = {
  // Profiles
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    
    if (error) throw error
    return data
  },

  async updateProfile(userId: string, updates: Partial<Profile>) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async updatePushSubscription(userId: string, subscription: any) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ 
        push_subscription: subscription,
        updated_at: new Date().toISOString() 
      })
      .eq('id', userId)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async setPreferredRitual(ritualKind: 'enter' | 'exit', ritualId: string) {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('Not authenticated')

    const updateField = ritualKind === 'enter' ? 'preferred_enter_ritual_id' : 'preferred_exit_ritual_id'
    
    const { error } = await supabase
      .from('profiles')
      .update({
        [updateField]: ritualId,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.user.id)
    
    if (error) throw error
  },

  // Rituals
  async getRituals(kind?: 'enter' | 'exit') {
    let query = supabase
      .from('rituals')
      .select('*')
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })

    if (kind) {
      query = query.eq('kind', kind)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  async createRitual(ritual: Omit<Ritual, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('rituals')
      .insert(ritual)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async updateRitual(id: string, updates: Partial<Ritual>) {
    const { data, error } = await supabase
      .from('rituals')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteRitual(id: string) {
    const { error } = await supabase
      .from('rituals')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  // Library functions with filtering and search
  async getLibraryRituals(options: {
    kind?: 'enter' | 'exit'
    category?: string
    role?: 'student' | 'nurse'
    search?: string
    userId?: string
    favoritesFirst?: boolean
  }) {
    const { kind, category, role, search, userId, favoritesFirst } = options
    
    let query = supabase
      .from('rituals')
      .select('*')
    
    // Filter by kind
    if (kind) {
      query = query.eq('kind', kind)
    }
    
    // Filter by category
    if (category) {
      query = query.eq('category', category)
    }
    
    // Filter by role (check if role_filter array contains the role)
    if (role) {
      // Use array overlap operator to check if role_filter contains the role
      query = query.filter('role_filter', 'cs', `{${role}}`)
    }
    
    // Search in title and instructions
    if (search) {
      query = query.or(`title.ilike.%${search}%,instructions.ilike.%${search}%`)
    }
    
    // Get favorites if userId provided
    let favoriteIds: string[] = []
    if (userId && favoritesFirst) {
      const { data: favorites } = await supabase
        .from('favorite_rituals')
        .select('ritual_id')
        .eq('user_id', userId)
      favoriteIds = favorites?.map(f => f.ritual_id) || []
    }
    
    // Order: favorites first if requested, then by usage count, then by title
    if (favoritesFirst && favoriteIds.length > 0) {
      // This is a bit complex - we'll sort in memory for favorites
      const { data, error } = await query
      if (error) throw error
      
      const sorted = data.sort((a, b) => {
        const aIsFavorite = favoriteIds.includes(a.id)
        const bIsFavorite = favoriteIds.includes(b.id)
        if (aIsFavorite && !bIsFavorite) return -1
        if (!aIsFavorite && bIsFavorite) return 1
        return (b.usage_count || 0) - (a.usage_count || 0)
      })
      return sorted
    } else {
      query = query.order('usage_count', { ascending: false })
      query = query.order('title', { ascending: true })
    }
    
    const { data, error } = await query
    if (error) throw error
    return data
  },

  // Favorites management
  async getFavoriteRituals(userId: string) {
    const { data, error } = await supabase
      .from('favorite_rituals')
      .select('ritual_id')
      .eq('user_id', userId)
    
    if (error) throw error
    return data.map(f => f.ritual_id)
  },

  async addFavoriteRitual(userId: string, ritualId: string) {
    const { data, error } = await supabase
      .from('favorite_rituals')
      .insert({ user_id: userId, ritual_id: ritualId })
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async removeFavoriteRitual(userId: string, ritualId: string) {
    const { error } = await supabase
      .from('favorite_rituals')
      .delete()
      .eq('user_id', userId)
      .eq('ritual_id', ritualId)
    
    if (error) throw error
  },

  async isFavoriteRitual(userId: string, ritualId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('favorite_rituals')
      .select('id')
      .eq('user_id', userId)
      .eq('ritual_id', ritualId)
      .single()
    
    if (error && error.code !== 'PGRST116') throw error // PGRST116 = not found
    return !!data
  },

  // Create a personal copy of a ritual (for editing defaults)
  async duplicateRitual(ritualId: string, userId: string) {
    // Get the original ritual
    const { data: original, error: fetchError } = await supabase
      .from('rituals')
      .select('*')
      .eq('id', ritualId)
      .single()
    
    if (fetchError) throw fetchError
    
    // Create a copy with user as owner and is_default = false
    const copy = {
      ...original,
      owner_id: userId,
      is_default: false,
      // Remove id, created_at, updated_at so they get new values
      id: undefined,
      created_at: undefined,
      updated_at: undefined
    }
    
    delete copy.id
    delete copy.created_at
    delete copy.updated_at
    
    const { data, error } = await supabase
      .from('rituals')
      .insert(copy)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  // Transitions
  async createTransition(transition: Omit<Transition, 'id'>) {
    console.debug('[DB] Creating transition:', transition)
    
    const { data, error } = await supabase
      .from('transitions')
      .insert(transition)
      .select()
      .single()
    
    if (error) {
      console.error('[DB] Error creating transition:', error)
      throw error
    }
    
    console.debug('[DB] Transition created successfully:', data)
    return data
  },

  async getTransitions(userId?: string, limit = 50) {
    let query = supabase
      .from('transitions')
      .select('*')
      .order('completed_at', { ascending: false })
      .limit(limit)

    if (userId) {
      query = query.eq('user_id', userId)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  // Notifications
  async getNotifications(userId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async createNotification(notification: Omit<Notification, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('notifications')
      .insert(notification)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async updateNotification(id: string, updates: Partial<Notification>) {
    const { data, error } = await supabase
      .from('notifications')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteNotification(id: string) {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  // Admin functions - simple frontend queries instead of RPCs
  async getActiveUsers(daysBack = 7) {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysBack)
    
    const { data, error } = await supabase
      .from('transitions')
      .select('user_id')
      .gte('completed_at', cutoffDate.toISOString())
    
    if (error) throw error
    
    const uniqueUsers = new Set(data?.map(t => t.user_id) || [])
    return { active_users: uniqueUsers.size }
  },

  async getTransitionsPerDay(daysBack = 14) {
    if (daysBack <= 0) return []
    
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysBack)
    
    const { data, error } = await supabase
      .from('transitions')
      .select('completed_at')
      .gte('completed_at', cutoffDate.toISOString())
      .order('completed_at', { ascending: true })
    
    if (error) throw error
    
    // Group by date
    const dailyCounts = new Map()
    data?.forEach(t => {
      const date = new Date(t.completed_at).toISOString().split('T')[0]
      dailyCounts.set(date, (dailyCounts.get(date) || 0) + 1)
    })
    
    // Convert to array format expected by charts
    return Array.from(dailyCounts.entries()).map(([date, count]) => ({
      date,
      transitions: count
    }))
  },

  async getAvgTransitionsPerUser(daysBack = 7) {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysBack)
    
    const { data, error } = await supabase
      .from('transitions')
      .select('user_id')
      .gte('completed_at', cutoffDate.toISOString())
    
    if (error) throw error
    
    const uniqueUsers = new Set(data?.map(t => t.user_id) || [])
    const totalTransitions = data?.length || 0
    const avgTransitions = uniqueUsers.size > 0 ? 
      Math.round((totalTransitions / uniqueUsers.size) * 100) / 100 : 0
    
    return { avg_transitions: avgTransitions }
  },

  async getRetentionData() {
    // Get users active in last 30 days
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    
    const { data: allActivity, error } = await supabase
      .from('transitions')
      .select('user_id, completed_at')
      .gte('completed_at', thirtyDaysAgo.toISOString())
    
    if (error) throw error
    
    // Group by user
    const userActivity = new Map()
    allActivity?.forEach(t => {
      if (!userActivity.has(t.user_id)) {
        userActivity.set(t.user_id, { count: 0, lastActivity: null })
      }
      const activity = userActivity.get(t.user_id)
      activity.count++
      const activityDate = new Date(t.completed_at)
      if (!activity.lastActivity || activityDate > activity.lastActivity) {
        activity.lastActivity = activityDate
      }
    })
    
    // Count retained users (active in last 7 days with 3+ transitions)
    let retainedUsers = 0
    userActivity.forEach(activity => {
      if (activity.lastActivity >= sevenDaysAgo && activity.count >= 3) {
        retainedUsers++
      }
    })
    
    const totalUsers = userActivity.size
    const retentionRate = totalUsers > 0 ? 
      Math.round((retainedUsers / totalUsers) * 100 * 100) / 100 : 0
    
    return { retention_rate: retentionRate }
  },

  // Organization functions
  async createOrganization(name: string) {
    // Generate a random 6-character code
    const generateCode = () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
      let result = ''
      for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length))
      }
      return result
    }

    // Keep trying until we get a unique code
    let code = generateCode()
    let attempts = 0
    while (attempts < 10) {
      const { data: existing } = await supabase
        .from('organizations')
        .select('id')
        .eq('code', code)
        .single()
      
      if (!existing) break
      code = generateCode()
      attempts++
    }

    if (attempts >= 10) {
      throw new Error('Failed to generate unique organization code')
    }

    // Create the organization
    const { data, error } = await supabase
      .from('organizations')
      .insert({
        name,
        code,
        created_by: (await supabase.auth.getUser()).data.user?.id,
        supervisor_id: (await supabase.auth.getUser()).data.user?.id
      })
      .select()
      .single()

    if (error) throw error
    
    return {
      organization_id: data.id,
      organization_code: data.code
    }
  },

  async joinOrganization(code: string) {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('Not authenticated')

    // Find the organization by code
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .select('id, name')
      .eq('code', code)
      .single()

    if (orgError || !org) {
      return { success: false, message: 'Organization code not found' }
    }

    // Check if user is already a member of this organization
    const { data: profile } = await supabase
      .from('profiles')
      .select('organization_id')
      .eq('id', user.user.id)
      .single()

    if (profile?.organization_id === org.id) {
      return { success: false, message: 'You are already a member of this organization' }
    }

    // Join the organization by updating the user's profile
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        organization_id: org.id,
        organization_role: 'member',
        updated_at: new Date().toISOString()
      })
      .eq('id', user.user.id)

    if (updateError) {
      console.error('Error updating profile:', updateError)
      return { success: false, message: 'Failed to join organization' }
    }

    return {
      success: true,
      organization_id: org.id,
      organization_name: org.name
    }
  },

  async getOrganizations() {
    console.debug('[DB] Fetching organizations (simple approach)')
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('Not authenticated')

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, organization_id')
      .eq('id', user.user.id)
      .single()

    if (!profile) throw new Error('Profile not found')

    console.debug('[DB] User profile', { role: profile.role, organization_id: profile.organization_id })

    // Just fetch ALL organizations - no complex filtering
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('[DB] Error fetching organizations:', error)
      throw error
    }
    
    const allOrgs = data || []
    console.debug('[DB] All organizations fetched from DB', { count: allOrgs.length })

    // Filter client-side based on user role
    let result: typeof allOrgs = []
    
    if (profile.role === 'org_owner') {
      // Org owners see organizations they created
      result = allOrgs.filter(org => org.created_by === user.user.id)
      console.debug('[DB] Filtered for org_owner by created_by', { count: result.length })
    } else if (profile.organization_id) {
      // Regular users see the org they're a member of
      result = allOrgs.filter(org => org.id === profile.organization_id)
      console.debug('[DB] Filtered for regular user by organization_id', { count: result.length })
    } else {
      // No org access
      result = []
      console.debug('[DB] User has no org access')
    }
    
    console.debug('[DB] Final result', { 
      count: result.length, 
      result: result.map(org => ({ id: org.id, name: org.name, created_by: org.created_by }))
    })
    return result
  },

  async getOrganizationMembers(organizationId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, role, organization_role, created_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    
    // Transform to match expected format
    return data?.map(profile => ({
      user_id: profile.id,
      display_name: profile.display_name,
      role: profile.role,
      organization_role: profile.organization_role,
      joined_at: profile.created_at
    })) || []
  },

  async getOrganizationAnalytics(organizationId: string): Promise<OrganizationAnalytics> {
    console.log('[DB] ========== getOrganizationAnalytics START ==========')
    console.log('[DB] Getting organization analytics for organizationId:', organizationId)
    
    // Get total members
    const { count: totalMembers, error: countError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('organization_id', organizationId)

    if (countError) {
      console.log('[DB] Error getting member count:', countError)
    }
    console.log('[DB] Total members count:', totalMembers)

    // Also get the actual profiles to see what's there
    const { data: allProfiles, error: allProfilesError } = await supabase
      .from('profiles')
      .select('id, display_name, organization_id, role, organization_role')
      .limit(10)

    if (allProfilesError) {
      console.log('[DB] Error getting all profiles:', allProfilesError)
    } else {
      console.log('[DB] Sample of all profiles in database:', allProfiles)
    }

    // Get last 7 days data
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const startDate = sevenDaysAgo.toISOString().split('T')[0]

    // Get organization members
    const { data: members } = await supabase
      .from('profiles')
      .select('id, display_name, organization_id')
      .eq('organization_id', organizationId)

    console.debug('[DB] Organization members:', members?.length || 0, members)

    if (!members || members.length === 0) {
      console.debug('[DB] No members found, returning zero analytics')
      return {
        total_members: 0,
        active_members_7d: 0,
        total_transitions_7d: 0,
        avg_transitions_per_member: 0
      }
    }

    const memberIds = members.map(m => m.id)
    console.debug('[DB] Member IDs:', memberIds)

    // Get ALL transitions for debugging
    const { data: allTransitions } = await supabase
      .from('transitions')
      .select('user_id, kind, completed_at')
      .order('completed_at', { ascending: false })
      .limit(10)

    console.debug('[DB] Recent transitions (all users):', allTransitions)

    // Get transitions in last 7 days for org members
    const { data: transitions, error: transitionsError } = await supabase
      .from('transitions')
      .select('user_id, kind, completed_at')
      .in('user_id', memberIds)
      .gte('completed_at', `${startDate}T00:00:00`)

    if (transitionsError) {
      console.error('[DB] Error fetching transitions:', transitionsError)
      throw transitionsError
    }

    console.debug('[DB] Org member transitions found:', transitions?.length || 0, 'since', startDate)
    console.debug('[DB] Org member transitions:', transitions)

    const totalTransitions7d = transitions?.length || 0
    const activeMembers7d = new Set(transitions?.map(t => t.user_id) || []).size
    const avgTransitionsPerMember = activeMembers7d > 0 ? Math.round((totalTransitions7d / activeMembers7d) * 100) / 100 : 0

    const result = {
      total_members: totalMembers || 0,
      active_members_7d: activeMembers7d,
      total_transitions_7d: totalTransitions7d,
      avg_transitions_per_member: avgTransitionsPerMember
    }

    console.log('[DB] Organization analytics result:', result)
    console.log('[DB] ========== getOrganizationAnalytics END ==========')
    return result
  },

  async getMemberAnalytics(_organizationId: string, memberId: string): Promise<MemberAnalytics> {
    // Get all transitions for this member
    const { data: allTransitions } = await supabase
      .from('transitions')
      .select('completed_at, kind, ritual_id, rituals(title)')
      .eq('user_id', memberId)
      .order('completed_at', { ascending: false })

    // Get last 7 days data
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const startDate = sevenDaysAgo.toISOString().split('T')[0]

    const transitions7d = allTransitions?.filter(t => t.completed_at >= `${startDate}T00:00:00`) || []
    const lastActivity = allTransitions?.[0]?.completed_at || null

    // Get preferred rituals
    const { data: profile } = await supabase
      .from('profiles')
      .select('preferred_enter_ritual_id, preferred_exit_ritual_id')
      .eq('id', memberId)
      .single()

    const { data: enterRitual } = await supabase
      .from('rituals')
      .select('title')
      .eq('id', profile?.preferred_enter_ritual_id)
      .single()

    const { data: exitRitual } = await supabase
      .from('rituals')
      .select('title')
      .eq('id', profile?.preferred_exit_ritual_id)
      .single()

    return {
      total_transitions: allTransitions?.length || 0,
      transitions_7d: transitions7d.length,
      last_activity: lastActivity,
      preferred_enter_ritual: enterRitual?.title || null,
      preferred_exit_ritual: exitRitual?.title || null
    }
  },

  async updateMemberRole(_organizationId: string, memberId: string, role: 'admin' | 'supervisor' | 'member' | 'owner') {
    const { error } = await supabase
      .from('profiles')
      .update({
        organization_role: role,
        updated_at: new Date().toISOString()
      })
      .eq('id', memberId)
    
    if (error) throw error
  },

  async removeMember(organizationId: string, memberId: string) {
    const { error } = await supabase
      .from('profiles')
      .update({ organization_id: null, organization_role: null })
      .eq('id', memberId)
      .eq('organization_id', organizationId)
    
    if (error) throw error
  },

  async getOrganizationById(organizationId: string) {
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .eq('id', organizationId)
      .maybeSingle()
    
    if (error) throw error
    return data // may be null if not found
  },

  async leaveOrganization(userId: string) {
    const { error } = await supabase
      .from('profiles')
      .update({ organization_id: null, organization_role: null })
      .eq('id', userId)
    
    if (error) throw error
  },

  // User management functions (admin only)
  async getAllUsers() {
    const { data, error } = await supabase.rpc('get_all_users_admin')
    if (error) throw error
    return data
  },

  async updateUserRole(userId: string, role: 'default' | 'admin' | 'org_owner') {
    const { data, error } = await supabase.rpc('update_user_role_admin', {
      target_user_id: userId,
      new_role: role
    })
    
    if (error) throw error
    return data[0]
  },

  // Enhanced analytics functions - using direct queries instead of RPC
  async getOrganizationAnalyticsRange(organizationId: string, startDate: string, endDate: string): Promise<OrganizationAnalyticsDaily[]> {
    // Get all organization members first
    const { data: members } = await supabase
      .from('profiles')
      .select('id')
      .eq('organization_id', organizationId)

    if (!members || members.length === 0) {
      return []
    }

    const memberIds = members.map(m => m.id)

    // Get transitions for organization members
    const { data: transitions, error: transitionsError } = await supabase
      .from('transitions')
      .select(`
        completed_at,
        kind,
        ritual_id,
        user_id,
        rituals(title, duration_seconds)
      `)
      .in('user_id', memberIds)
      .gte('completed_at', `${startDate}T00:00:00`)
      .lte('completed_at', `${endDate}T23:59:59`)
      .order('completed_at', { ascending: false })

    if (transitionsError) throw transitionsError

    // Create a complete date range from startDate to endDate
    const dateRange = createDateRange(startDate, endDate)

    // Group by date and calculate analytics
    const dailyData = new Map<string, OrganizationAnalyticsDaily>()
    
    // Initialize all dates in range with zero values
    dateRange.forEach(date => {
      dailyData.set(date, {
        date,
        total_enter_transitions: 0,
        total_exit_transitions: 0,
        unique_active_members: 0,
        avg_ritual_duration_seconds: 0,
        most_popular_enter_ritual_title: null,
        most_popular_exit_ritual_title: null
      })
    })
    
    transitions?.forEach(transition => {
      // Convert UTC timestamp to user's local date
      const localDate = utcToLocalDate(transition.completed_at)
      
      if (dailyData.has(localDate)) {
        const dayData = dailyData.get(localDate)!
        if (transition.kind === 'enter') {
          dayData.total_enter_transitions++
        } else {
          dayData.total_exit_transitions++
        }
      }
    })

    // Calculate unique active members per day
    for (const [date, dayData] of dailyData) {
      const dayTransitions = transitions?.filter(t => {
        const localDate = utcToLocalDate(t.completed_at)
        return localDate === date
      }) || []
      
      dayData.unique_active_members = new Set(dayTransitions.map(t => t.user_id)).size
      
      // Calculate average duration
      const durations = dayTransitions
        .map(t => (t as any).rituals?.duration_seconds as number | undefined)
        .filter(d => d !== null && d !== undefined) as number[]
      
      if (durations.length > 0) {
        dayData.avg_ritual_duration_seconds = Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      }
    }

    return Array.from(dailyData.values()).sort((a, b) => a.date.localeCompare(b.date))
  },

  async getMemberAnalyticsRange(organizationId: string, startDate: string, endDate: string): Promise<MemberAnalyticsDaily[]> {
    // Get organization members
    const { data: members } = await supabase
      .from('profiles')
      .select('id, display_name')
      .eq('organization_id', organizationId)

    if (!members || members.length === 0) {
      return []
    }

    const memberIds = members.map(m => m.id)
    const memberMap = new Map(members.map(m => [m.id, m.display_name]))

    // Get transitions for organization members
    const { data: transitions, error } = await supabase
      .from('transitions')
      .select(`
        user_id,
        completed_at,
        kind,
        ritual_id,
        rituals(title, duration_seconds)
      `)
      .in('user_id', memberIds)
      .gte('completed_at', `${startDate}T00:00:00`)
      .lte('completed_at', `${endDate}T23:59:59`)
      .order('completed_at', { ascending: false })

    if (error) throw error

    // Group by user and date
    const memberData = new Map<string, MemberAnalyticsDaily>()
    
    transitions?.forEach(transition => {
      // Convert UTC timestamp to user's local date
      const localDate = utcToLocalDate(transition.completed_at)
      const key = `${transition.user_id}-${localDate}`
      
      if (!memberData.has(key)) {
        memberData.set(key, {
          user_id: transition.user_id,
          display_name: memberMap.get(transition.user_id) || null,
          date: localDate,
          enter_transitions: 0,
          exit_transitions: 0,
          total_ritual_time_seconds: 0,
          enter_ritual_titles: [],
          exit_ritual_titles: []
        })
      }
      
      const memberDay = memberData.get(key)!
      if (transition.kind === 'enter') {
        memberDay.enter_transitions++
        if ((transition as any).rituals?.title) {
          memberDay.enter_ritual_titles.push((transition as any).rituals.title as string)
        }
      } else {
        memberDay.exit_transitions++
        if ((transition as any).rituals?.title) {
          memberDay.exit_ritual_titles.push((transition as any).rituals.title as string)
        }
      }

      // Add ritual duration to total time
      if ((transition as any).rituals?.duration_seconds) {
        memberDay.total_ritual_time_seconds += (transition as any).rituals.duration_seconds as number
      }
    })

    return Array.from(memberData.values()).sort((a, b) => b.date.localeCompare(a.date))
  },

  async getOrganizationRitualStats(organizationId: string, startDate: string, endDate: string): Promise<RitualUsageStats[]> {
    // Get organization members
    const { data: members } = await supabase
      .from('profiles')
      .select('id')
      .eq('organization_id', organizationId)

    if (!members || members.length === 0) {
      return []
    }

    const memberIds = members.map(m => m.id)

    // Get transitions for organization members
    const { data: transitions, error } = await supabase
      .from('transitions')
      .select(`
        ritual_id,
        kind,
        user_id,
        rituals(title, duration_seconds)
      `)
      .in('user_id', memberIds)
      .gte('completed_at', `${startDate}T00:00:00`)
      .lte('completed_at', `${endDate}T23:59:59`)

    if (error) throw error

    // Group by ritual
    const ritualStats = new Map<string, RitualUsageStats>()
    
    transitions?.forEach(transition => {
      const ritualId = transition.ritual_id
      if (!ritualId || !transition.rituals) return
      
      if (!ritualStats.has(ritualId)) {
        ritualStats.set(ritualId, {
          ritual_id: ritualId,
          ritual_title: (transition as any).rituals.title as string,
          ritual_kind: transition.kind as 'enter' | 'exit',
          usage_count: 0,
          unique_users: 0,
          avg_duration_seconds: ((transition as any).rituals.duration_seconds as number | undefined) || 0
        })
      }
      
      ritualStats.get(ritualId)!.usage_count++
    })

    // Calculate unique users for each ritual
    for (const [ritualId, stats] of ritualStats) {
      const ritualTransitions = transitions?.filter(t => t.ritual_id === ritualId) || []
      stats.unique_users = new Set(ritualTransitions.map(t => t.user_id)).size
    }

    return Array.from(ritualStats.values()).sort((a, b) => b.usage_count - a.usage_count)
  },

  // Dashboard Analytics
  async getUserStreak(userId: string): Promise<UserStreak> {
    // Get all transitions for user, grouped by date
    const { data: transitions, error } = await supabase
      .from('transitions')
      .select('completed_at')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })

    if (error) throw error

    if (!transitions || transitions.length === 0) {
      return {
        current_streak: 0,
        longest_streak: 0,
        last_activity_date: null
      }
    }

    // Group transitions by date (local date, not UTC)
    const dates = new Set<string>()
    transitions.forEach(t => {
      const date = new Date(t.completed_at).toISOString().split('T')[0]
      dates.add(date)
    })

    const sortedDates = Array.from(dates).sort((a, b) => b.localeCompare(a))
    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]

    // Calculate current streak
    let currentStreak = 0
    let checkDate = today
    let dateIndex = 0

    // If today has activity, start from today
    if (sortedDates[0] === today) {
      currentStreak = 1
      checkDate = yesterday
      dateIndex = 1
    } else if (sortedDates[0] === yesterday) {
      // If yesterday has activity but not today, streak is 1
      currentStreak = 1
      checkDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      dateIndex = 1
    }

    // Continue counting consecutive days
    while (dateIndex < sortedDates.length) {
      const expectedDate = checkDate
      if (sortedDates[dateIndex] === expectedDate) {
        currentStreak++
        dateIndex++
        const checkDateObj = new Date(expectedDate)
        checkDateObj.setDate(checkDateObj.getDate() - 1)
        checkDate = checkDateObj.toISOString().split('T')[0]
      } else {
        break
      }
    }

    // Calculate longest streak
    let longestStreak = 1
    let tempStreak = 1
    for (let i = 1; i < sortedDates.length; i++) {
      const prevDate = new Date(sortedDates[i - 1])
      const currDate = new Date(sortedDates[i])
      const daysDiff = Math.floor((prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24))
      
      if (daysDiff === 1) {
        tempStreak++
        longestStreak = Math.max(longestStreak, tempStreak)
      } else {
        tempStreak = 1
      }
    }

    return {
      current_streak: currentStreak,
      longest_streak: longestStreak,
      last_activity_date: sortedDates[0] || null
    }
  },

  async getUserTotalTime(userId: string, daysBack?: number): Promise<number> {
    let query = supabase
      .from('transitions')
      .select(`
        ritual_id,
        rituals(duration_seconds)
      `)
      .eq('user_id', userId)

    if (daysBack) {
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysBack)
      query = query.gte('completed_at', cutoffDate.toISOString())
    }

    const { data, error } = await query

    if (error) throw error

    let totalSeconds = 0
    data?.forEach(transition => {
      const duration = (transition as any).rituals?.duration_seconds
      if (duration && typeof duration === 'number') {
        totalSeconds += duration
      }
    })

    return totalSeconds
  },

  async getUserWeeklyStats(userId: string) {
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    sevenDaysAgo.setHours(0, 0, 0, 0)

    const { data, error } = await supabase
      .from('transitions')
      .select('completed_at, kind')
      .eq('user_id', userId)
      .gte('completed_at', sevenDaysAgo.toISOString())
      .order('completed_at', { ascending: true })

    if (error) throw error

    // Group by date
    const statsByDate = new Map<string, { count: number; enter_count: number; exit_count: number }>()

    // Initialize all 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      date.setHours(0, 0, 0, 0)
      const dateStr = date.toISOString().split('T')[0]
      statsByDate.set(dateStr, { count: 0, enter_count: 0, exit_count: 0 })
    }

    data?.forEach(transition => {
      const dateStr = new Date(transition.completed_at).toISOString().split('T')[0]
      const stats = statsByDate.get(dateStr)
      if (stats) {
        stats.count++
        if (transition.kind === 'enter') {
          stats.enter_count++
        } else {
          stats.exit_count++
        }
      }
    })

    return Array.from(statsByDate.entries())
      .map(([date, stats]) => ({ date, ...stats }))
      .sort((a, b) => a.date.localeCompare(b.date))
  },

  async getUserMonthlyStats(userId: string) {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    thirtyDaysAgo.setHours(0, 0, 0, 0)

    const { data: transitions, error: transitionsError } = await supabase
      .from('transitions')
      .select('kind, ritual_id')
      .eq('user_id', userId)
      .gte('completed_at', thirtyDaysAgo.toISOString())

    if (transitionsError) throw transitionsError

    const { data: rituals, error: ritualsError } = await supabase
      .from('rituals')
      .select('id, duration_seconds')
      .in('id', transitions?.map(t => t.ritual_id).filter(Boolean) || [])

    if (ritualsError) throw ritualsError

    const ritualDurations = new Map(rituals?.map(r => [r.id, r.duration_seconds]) || [])

    let enterCount = 0
    let exitCount = 0
    let totalTimeSeconds = 0

    transitions?.forEach(transition => {
      if (transition.kind === 'enter') {
        enterCount++
      } else {
        exitCount++
      }

      if (transition.ritual_id) {
        const duration = ritualDurations.get(transition.ritual_id) || 0
        totalTimeSeconds += duration
      }
    })

    return {
      total_transitions: transitions?.length || 0,
      enter_count: enterCount,
      exit_count: exitCount,
      total_time_seconds: totalTimeSeconds
    }
  },

  async getUserTransitionBreakdown(userId: string, daysBack?: number) {
    let query = supabase
      .from('transitions')
      .select('kind')
      .eq('user_id', userId)

    if (daysBack) {
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysBack)
      query = query.gte('completed_at', cutoffDate.toISOString())
    }

    const { data, error } = await query

    if (error) throw error

    let enterCount = 0
    let exitCount = 0

    data?.forEach(transition => {
      if (transition.kind === 'enter') {
        enterCount++
      } else {
        exitCount++
      }
    })

    const total = enterCount + exitCount
    const enterPercentage = total > 0 ? Math.round((enterCount / total) * 100) : 0
    const exitPercentage = total > 0 ? Math.round((exitCount / total) * 100) : 0

    return {
      enter_count: enterCount,
      exit_count: exitCount,
      enter_percentage: enterPercentage,
      exit_percentage: exitPercentage
    }
  },

  async getUserMostUsedRituals(userId: string, limit: number = 5) {
    const { data, error } = await supabase
      .from('transitions')
      .select(`
        ritual_id,
        kind,
        rituals(title)
      `)
      .eq('user_id', userId)
      .not('ritual_id', 'is', null)

    if (error) throw error

    const ritualCounts = new Map<string, { count: number; title: string; kind: 'enter' | 'exit' }>()

    data?.forEach(transition => {
      if (!transition.ritual_id) return
      const ritual = (transition as any).rituals
      if (!ritual) return

      const existing = ritualCounts.get(transition.ritual_id)
      if (existing) {
        existing.count++
      } else {
        ritualCounts.set(transition.ritual_id, {
          count: 1,
          title: ritual.title || 'Unknown',
          kind: transition.kind as 'enter' | 'exit'
        })
      }
    })

    return Array.from(ritualCounts.entries())
      .map(([ritual_id, data]) => ({
        ritual_id,
        ritual_title: data.title,
        ritual_kind: data.kind,
        usage_count: data.count
      }))
      .sort((a, b) => b.usage_count - a.usage_count)
      .slice(0, limit)
  },

  async getUserRecentActivity(userId: string, limit: number = 10) {
    const { data, error } = await supabase
      .from('transitions')
      .select(`
        id,
        ritual_id,
        kind,
        completed_at,
        rituals(title)
      `)
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(limit)

    if (error) throw error

    return data?.map(transition => ({
      id: transition.id,
      ritual_id: transition.ritual_id || undefined,
      ritual_title: (transition as any).rituals?.title || undefined,
      ritual_kind: transition.kind as 'enter' | 'exit',
      completed_at: transition.completed_at
    })) || []
  },

  async getUserDashboardStats(userId: string): Promise<UserDashboardStats> {
    const [streak, totalTime, weeklyStats, monthlyStats, breakdown, mostUsed, recentActivity] = await Promise.all([
      this.getUserStreak(userId),
      this.getUserTotalTime(userId),
      this.getUserWeeklyStats(userId),
      this.getUserMonthlyStats(userId),
      this.getUserTransitionBreakdown(userId),
      this.getUserMostUsedRituals(userId, 5),
      this.getUserRecentActivity(userId, 10)
    ])

    return {
      streak,
      total_time_seconds: totalTime,
      total_transitions: monthlyStats.total_transitions,
      weekly_stats: weeklyStats,
      monthly_stats: monthlyStats,
      transition_breakdown: breakdown,
      most_used_rituals: mostUsed,
      recent_activity: recentActivity
    }
  }
}
