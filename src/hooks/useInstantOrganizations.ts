import { useState, useEffect, useCallback } from 'react'
import { db } from '@/lib/supabase'
import { instantCache, cacheKeys } from '@/lib/instantCache'
import type { Organization, OrganizationMember, OrganizationAnalytics, MemberAnalytics } from '@/types'

export function useInstantOrganizations() {
  console.debug('[Orgs] useInstantOrganizations hook initialized')
  // Initialize state from cache to avoid spinner when warmed
  const cachedAtInit = instantCache.get<Organization[]>(cacheKeys.organizations) || []
  const [organizations, setOrganizations] = useState<Organization[]>(cachedAtInit)
  const [loading, setLoading] = useState(!cachedAtInit || cachedAtInit.length === 0)
  const [error, setError] = useState<string | null>(null)

  const loadOrganizations = useCallback(async (force?: boolean) => {
    try {
      // Only show loading if we have nothing in cache or force is true
      const existing = instantCache.get<Organization[]>(cacheKeys.organizations)
      if (force || !existing || existing.length === 0) {
        setLoading(true)
      }
      setError(null)

      // Check cache first
      const cachedOrgs = instantCache.get<Organization[]>(cacheKeys.organizations)
      console.debug('[Orgs] Cache check', { force, hasCachedOrgs: !!cachedOrgs, cachedCount: cachedOrgs?.length || 0 })
      
      if (!force && cachedOrgs) {
        console.debug('[Orgs] Using cached organizations', { count: cachedOrgs.length, cachedOrgs })
        setOrganizations(cachedOrgs)
        setLoading(false)
        return
      }

      console.debug('[Orgs] Loading organizations from DB', { force, bypassingCache: true })
      const data = await db.getOrganizations()
      console.debug('[Orgs] Loaded organizations from DB', { count: data?.length || 0, data })
      setOrganizations(data)
      instantCache.set(cacheKeys.organizations, data)
    } catch (err) {
      console.error('Error loading organizations:', err)
      setError(err instanceof Error ? err.message : 'Failed to load organizations')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    console.debug('[Orgs] useInstantOrganizations useEffect triggered')
    // Load, but prefer cache and don't forcibly clear it
    loadOrganizations(false)
  }, [loadOrganizations])

  const createOrganization = useCallback(async (name: string) => {
    try {
      console.debug('[Orgs] Creating organization', { name })
      const result = await db.createOrganization(name)
      console.debug('[Orgs] Created organization', result)
      // Invalidate cache so the newly created org appears immediately
      instantCache.delete(cacheKeys.organizations)
      await loadOrganizations(true) // Force refresh the list
      return result
    } catch (err) {
      console.error('Error creating organization:', err)
      throw err
    }
  }, [loadOrganizations])

  const joinOrganization = useCallback(async (code: string) => {
    try {
      console.debug('[Orgs] Joining organization by code', { code })
      const result = await db.joinOrganization(code)
      console.debug('[Orgs] Joined organization', result)
      // Invalidate cache so the joined org appears immediately
      instantCache.delete(cacheKeys.organizations)
      await loadOrganizations(true) // Force refresh the list
      return result
    } catch (err) {
      console.error('Error joining organization:', err)
      throw err
    }
  }, [loadOrganizations])

  return {
    organizations,
    loading,
    error,
    createOrganization,
    joinOrganization,
    refreshOrganizations: (force?: boolean) => loadOrganizations(!!force)
  }
}

export function useOrganizationMembers(organizationId: string | null) {
  const [members, setMembers] = useState<OrganizationMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadMembers = async () => {
    if (!organizationId) {
      setMembers([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Check cache first
      const cacheKey = `org_members_${organizationId}`
      const cachedMembers = instantCache.get<OrganizationMember[]>(cacheKey)
      if (cachedMembers) {
        setMembers(cachedMembers)
        setLoading(false)
        return
      }

      const data = await db.getOrganizationMembers(organizationId)
      setMembers(data)
      instantCache.set(cacheKey, data)
    } catch (err) {
      console.error('Error loading organization members:', err)
      setError(err instanceof Error ? err.message : 'Failed to load members')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMembers()
  }, [organizationId])

  const updateMemberRole = async (memberId: string, role: 'admin' | 'supervisor' | 'member' | 'owner') => {
    if (!organizationId) return

    try {
      await db.updateMemberRole(organizationId, memberId, role)
      await loadMembers() // Refresh the list
    } catch (err) {
      console.error('Error updating member role:', err)
      throw err
    }
  }

  const removeMember = async (memberId: string) => {
    if (!organizationId) return

    try {
      await db.removeMember(organizationId, memberId)
      await loadMembers() // Refresh the list
    } catch (err) {
      console.error('Error removing member:', err)
      throw err
    }
  }

  return {
    members,
    loading,
    error,
    updateMemberRole,
    removeMember,
    refreshMembers: loadMembers
  }
}

export function useOrganizationAnalytics(organizationId: string | null) {
  console.log('[OrgAnalytics] Hook initialized with organizationId:', organizationId)
  const [analytics, setAnalytics] = useState<OrganizationAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadAnalytics = useCallback(async () => {
    console.log('[OrgAnalytics] loadAnalytics CALLED with organizationId:', organizationId)
    
    if (!organizationId) {
      console.log('[OrgAnalytics] No organizationId, setting null and returning')
      setAnalytics(null)
      setLoading(false)
      return
    }

    try {
      console.log('[OrgAnalytics] Starting analytics load for org:', organizationId)
      setLoading(true)
      setError(null)

      // Check cache first
      const cacheKey = `org_analytics_${organizationId}`
      const cachedAnalytics = instantCache.get<OrganizationAnalytics>(cacheKey)
      if (cachedAnalytics) {
        console.log('[OrgAnalytics] Using cached analytics:', cachedAnalytics)
        setAnalytics(cachedAnalytics)
        setLoading(false)
        return
      }

      console.log('[OrgAnalytics] About to call db.getOrganizationAnalytics for org:', organizationId)
      const data = await db.getOrganizationAnalytics(organizationId)
      console.log('[OrgAnalytics] db.getOrganizationAnalytics returned:', data)
      setAnalytics(data)
      instantCache.set(cacheKey, data)
    } catch (err) {
      console.error('[OrgAnalytics] Error loading organization analytics:', err)
      setError(err instanceof Error ? err.message : 'Failed to load analytics')
    } finally {
      console.log('[OrgAnalytics] loadAnalytics finished, setting loading to false')
      setLoading(false)
    }
  }, [organizationId])

  useEffect(() => {
    console.log('[OrgAnalytics] useEffect triggered with organizationId:', organizationId)
    loadAnalytics()
  }, [loadAnalytics])

  return {
    analytics,
    loading,
    error,
    refreshAnalytics: loadAnalytics
  }
}

export function useMemberAnalytics(organizationId: string | null, memberId: string | null) {
  const [analytics, setAnalytics] = useState<MemberAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadAnalytics = async () => {
    if (!organizationId || !memberId) {
      setAnalytics(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Check cache first
      const cacheKey = `member_analytics_${organizationId}_${memberId}`
      const cachedAnalytics = instantCache.get<MemberAnalytics>(cacheKey)
      if (cachedAnalytics) {
        setAnalytics(cachedAnalytics)
        setLoading(false)
        return
      }

      const data = await db.getMemberAnalytics(organizationId, memberId)
      setAnalytics(data)
      instantCache.set(cacheKey, data)
    } catch (err) {
      console.error('Error loading member analytics:', err)
      setError(err instanceof Error ? err.message : 'Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [organizationId, memberId])

  return {
    analytics,
    loading,
    error,
    refreshAnalytics: loadAnalytics
  }
}
