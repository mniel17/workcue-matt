import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { db, supabase } from '@/lib/supabase'
import { Button } from '@/components/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { SimpleChart } from '@/components/Charts/SimpleChart'
import type { AdminMetrics } from '@/types'

export function Admin() {
  const { profile } = useInstantAuth()
  const navigate = useNavigate()
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [timeRange, setTimeRange] = useState<'7' | '14' | '30'>('14')

  useEffect(() => {
    if (profile?.role === 'admin') {
      loadMetrics()
    }
  }, [profile, timeRange])

  const loadMetrics = async () => {
    try {
      setLoading(true)
      setError('')

      const [activeUsers, transitionsPerDay, avgTransitions, retention] = await Promise.all([
        db.getActiveUsers(parseInt(timeRange)),
        db.getTransitionsPerDay(parseInt(timeRange)),
        db.getAvgTransitionsPerUser(parseInt(timeRange)),
        db.getRetentionData()
      ])

      // Get total users count separately
      const { data: totalUsersData } = await supabase
        .from('profiles')
        .select('id', { count: 'exact' })
      
      const totalUsers = totalUsersData?.length || 0

      setMetrics({
        activeUsers: {
          active_users: activeUsers.active_users,
          total_users: totalUsers
        },
        transitionsPerDay: transitionsPerDay.map(day => ({
          date: day.date,
          enter_count: 0, // Not available in current implementation
          exit_count: 0,  // Not available in current implementation
          total_count: day.transitions
        })),
        avgTransitions,
        retention: {
          current_week_users: 0, // Not available in current implementation
          previous_week_users: 0, // Not available in current implementation
          retention_rate: retention.retention_rate
        }
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load metrics')
    } finally {
      setLoading(false)
    }
  }

  if (profile?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-4xl mb-4">🔒</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Access Denied
              </h2>
              <p className="text-gray-600">
                You need admin privileges to view this page.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading admin metrics...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-4xl mb-4">❌</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Error Loading Metrics
              </h2>
              <p className="text-gray-600 mb-6">{error}</p>
              <Button onClick={loadMetrics} variant="primary">
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-gray-600">No metrics data available</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
              <p className="text-gray-600">System-wide metrics and analytics</p>
            </div>
            <div className="flex space-x-2">
              <Button
                variant={timeRange === '7' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setTimeRange('7')}
              >
                7 days
              </Button>
              <Button
                variant={timeRange === '14' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setTimeRange('14')}
              >
                14 days
              </Button>
              <Button
                variant={timeRange === '30' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setTimeRange('30')}
              >
                30 days
              </Button>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
            onClick={() => navigate('/app/admin/users')}
          >
            <CardContent className="py-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {metrics.activeUsers.active_users}
                  </p>
                  <p className="text-xs text-gray-500">
                    of {metrics.activeUsers.total_users} total
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Avg Transitions</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {metrics.avgTransitions.avg_transitions}
                  </p>
                  <p className="text-xs text-gray-500">per active user</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Retention Rate</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {metrics.retention.retention_rate}%
                  </p>
                  <p className="text-xs text-gray-500">week-over-week</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {metrics.activeUsers.total_users}
                  </p>
                  <p className="text-xs text-gray-500">registered</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Transitions Per Day</CardTitle>
            </CardHeader>
            <CardContent>
              <SimpleChart 
                data={metrics.transitionsPerDay} 
                type="bar"
                height={300}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Transition Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <SimpleChart 
                data={metrics.transitionsPerDay} 
                type="line"
                height={300}
              />
            </CardContent>
          </Card>
        </div>

        {/* Retention Details */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Retention Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">
                  {metrics.retention.current_week_users}
                </p>
                <p className="text-sm text-gray-600">Active This Week</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">
                  {metrics.retention.previous_week_users}
                </p>
                <p className="text-sm text-gray-600">Active Last Week</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">
                  {metrics.retention.retention_rate}%
                </p>
                <p className="text-sm text-gray-600">Retention Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
