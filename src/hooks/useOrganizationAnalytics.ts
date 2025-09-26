import { useState } from 'react'
import { db } from '@/lib/supabase'
import { instantCache } from '@/lib/instantCache'
import type { OrganizationAnalyticsDaily, MemberAnalyticsDaily, RitualUsageStats } from '@/types'

export function useOrganizationAnalytics(organizationId: string | null) {
  const [analytics, setAnalytics] = useState<OrganizationAnalyticsDaily[]>([])
  const [memberAnalytics, setMemberAnalytics] = useState<MemberAnalyticsDaily[]>([])
  const [ritualStats, setRitualStats] = useState<RitualUsageStats[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadAnalytics = async (startDate: string, endDate: string) => {
    if (!organizationId) {
      setAnalytics([])
      setMemberAnalytics([])
      setRitualStats([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Check cache first
      const cacheKey = `org_analytics_${organizationId}_${startDate}_${endDate}`
      const cachedData = instantCache.get<{
        analytics: OrganizationAnalyticsDaily[]
        memberAnalytics: MemberAnalyticsDaily[]
        ritualStats: RitualUsageStats[]
      }>(cacheKey)

      if (cachedData) {
        setAnalytics(cachedData.analytics)
        setMemberAnalytics(cachedData.memberAnalytics)
        setRitualStats(cachedData.ritualStats)
        setLoading(false)
        return
      }

      // Load all analytics data in parallel
      const [analyticsData, memberData, ritualData] = await Promise.all([
        db.getOrganizationAnalyticsRange(organizationId, startDate, endDate),
        db.getMemberAnalyticsRange(organizationId, startDate, endDate),
        db.getOrganizationRitualStats(organizationId, startDate, endDate)
      ])

      const data = {
        analytics: analyticsData,
        memberAnalytics: memberData,
        ritualStats: ritualData
      }

      setAnalytics(analyticsData)
      setMemberAnalytics(memberData)
      setRitualStats(ritualData)
      
      // Cache the data
      instantCache.set(cacheKey, data)
    } catch (err) {
      console.error('Error loading organization analytics:', err)
      setError(err instanceof Error ? err.message : 'Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  const refreshAnalytics = (startDate: string, endDate: string) => {
    if (!organizationId) return
    
    // Clear cache and reload
    const cacheKey = `org_analytics_${organizationId}_${startDate}_${endDate}`
    instantCache.delete(cacheKey)
    loadAnalytics(startDate, endDate)
  }

  return {
    analytics,
    memberAnalytics,
    ritualStats,
    loading,
    error,
    loadAnalytics,
    refreshAnalytics
  }
}

// Helper hook for date range management
export function useAnalyticsDateRange() {
  const [startDate, setStartDate] = useState<string>(() => {
    const date = new Date()
    date.setDate(date.getDate() - 7) // Default to last 7 days
    return date.toISOString().split('T')[0]
  })
  
  const [endDate, setEndDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0]
  })

  const setDateRange = (start: string, end: string) => {
    setStartDate(start)
    setEndDate(end)
  }

  const setPresetRange = (preset: '7d' | '30d' | '90d' | '1y') => {
    const end = new Date()
    const start = new Date()
    
    switch (preset) {
      case '7d':
        start.setDate(end.getDate() - 7)
        break
      case '30d':
        start.setDate(end.getDate() - 30)
        break
      case '90d':
        start.setDate(end.getDate() - 90)
        break
      case '1y':
        start.setFullYear(end.getFullYear() - 1)
        break
    }
    
    setStartDate(start.toISOString().split('T')[0])
    setEndDate(end.toISOString().split('T')[0])
  }

  return {
    startDate,
    endDate,
    setDateRange,
    setPresetRange
  }
}


