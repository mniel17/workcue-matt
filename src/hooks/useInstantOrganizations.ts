import { useState, useEffect } from 'react'
import { db } from '@/lib/supabase'
import { instantCache, cacheKeys } from '@/lib/instantCache'
import type { Organization, OrganizationMember, OrganizationAnalytics, MemberAnalytics } from '@/types'

export function useInstantOrganizations() {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadOrganizations = async () => {
    try {
      setLoading(true)
      setError(null)

      // Check cache first
      const cachedOrgs = instantCache.get<Organization[]>(cacheKeys.organizations)
      if (cachedOrgs) {
        setOrganizations(cachedOrgs)
        setLoading(false)
        return
      }

      const data = await db.getOrganizations()
      setOrganizations(data)
      instantCache.set(cacheKeys.organizations, data)
    } catch (err) {
      console.error('Error loading organizations:', err)
      setError(err instanceof Error ? err.message : 'Failed to load organizations')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrganizations()
  }, [])

  const createOrganization = async (name: string) => {
    try {
      const result = await db.createOrganization(name)
      await loadOrganizations() // Refresh the list
      return result
    } catch (err) {
      console.error('Error creating organization:', err)
      throw err
    }
  }

  const joinOrganization = async (code: string) => {
    try {
      const result = await db.joinOrganization(code)
      await loadOrganizations() // Refresh the list
      return result
    } catch (err) {
      console.error('Error joining organization:', err)
      throw err
    }
  }

  return {
    organizations,
    loading,
    error,
    createOrganization,
    joinOrganization,
    refreshOrganizations: loadOrganizations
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
  const [analytics, setAnalytics] = useState<OrganizationAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadAnalytics = async () => {
    if (!organizationId) {
      setAnalytics(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Check cache first
      const cacheKey = `org_analytics_${organizationId}`
      const cachedAnalytics = instantCache.get<OrganizationAnalytics>(cacheKey)
      if (cachedAnalytics) {
        setAnalytics(cachedAnalytics)
        setLoading(false)
        return
      }

      const data = await db.getOrganizationAnalytics(organizationId)
      setAnalytics(data)
      instantCache.set(cacheKey, data)
    } catch (err) {
      console.error('Error loading organization analytics:', err)
      setError(err instanceof Error ? err.message : 'Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [organizationId])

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
