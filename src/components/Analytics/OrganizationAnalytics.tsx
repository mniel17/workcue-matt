import { useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { Button } from '@/components/Button'
import { useOrganizationAnalytics, useAnalyticsDateRange } from '@/hooks/useOrganizationAnalytics'
import { AnalyticsCharts } from './AnalyticsCharts'
import { MemberAnalyticsTable } from './MemberAnalyticsTable'
import { RitualUsageStats } from './RitualUsageStats'
import type { Organization } from '@/types'

interface OrganizationAnalyticsProps {
  organization: Organization
}

export function OrganizationAnalytics({ organization }: OrganizationAnalyticsProps) {
  const { startDate, endDate, setDateRange, setPresetRange } = useAnalyticsDateRange()
  const { analytics, memberAnalytics, ritualStats, loading, error, loadAnalytics } = useOrganizationAnalytics(organization.id)

  // Load analytics when date range changes
  useEffect(() => {
    loadAnalytics(startDate, endDate)
  }, [startDate, endDate, organization.id])

  const handleDateRangeChange = (newStartDate: string, newEndDate: string) => {
    setDateRange(newStartDate, newEndDate)
    loadAnalytics(newStartDate, newEndDate)
  }

  const handlePresetChange = (preset: '7d' | '30d' | '90d' | '1y') => {
    setPresetRange(preset)
    // The hook will update the dates, and we'll load analytics in the next render
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 dark:border-cyan-400 mx-auto"></div>
          <p className="mt-4 text-gray-700 dark:text-slate-100/70">Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="text-center py-8">
            <div className="text-red-600 dark:text-red-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Error Loading Analytics</h3>
            <p className="text-gray-700 dark:text-slate-100/70 mb-4">{error}</p>
            <Button onClick={() => loadAnalytics(startDate, endDate)}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Date Range Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Analytics Time Range</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-100/80 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => handleDateRangeChange(e.target.value, endDate)}
                  className="w-full px-3 py-2 bg-white dark:bg-dark-card border border-gray-300 dark:border-cyan-300/20 text-gray-900 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-cyan-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-100/80 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => handleDateRangeChange(startDate, e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-dark-card border border-gray-300 dark:border-cyan-300/20 text-gray-900 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-cyan-400"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePresetChange('7d')}
                className={startDate === new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] ? 'bg-primary-50' : ''}
              >
                Last 7 days
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePresetChange('30d')}
                className={startDate === new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] ? 'bg-primary-50' : ''}
              >
                Last 30 days
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePresetChange('90d')}
                className={startDate === new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] ? 'bg-primary-50' : ''}
              >
                Last 90 days
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-600 dark:text-cyan-400">
                {analytics.reduce((sum, day) => sum + day.total_enter_transitions + day.total_exit_transitions, 0)}
              </div>
              <div className="text-sm text-gray-700 dark:text-slate-100/70">Total Transitions</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {analytics.reduce((sum, day) => sum + day.unique_active_members, 0)}
              </div>
              <div className="text-sm text-gray-700 dark:text-slate-100/70">Active Members</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {analytics.length > 0 ? Math.round(analytics.reduce((sum, day) => sum + day.avg_ritual_duration_seconds, 0) / analytics.length) : 0}s
              </div>
              <div className="text-sm text-gray-700 dark:text-slate-100/70">Avg Ritual Duration</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {ritualStats.length}
              </div>
              <div className="text-sm text-gray-700 dark:text-slate-100/70">Unique Rituals Used</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <AnalyticsCharts analytics={analytics} />

      {/* Member Analytics Table */}
      <MemberAnalyticsTable memberAnalytics={memberAnalytics} />

      {/* Ritual Usage Stats */}
      <RitualUsageStats ritualStats={ritualStats} />
    </div>
  )
}
