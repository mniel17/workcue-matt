import { useState, useEffect } from 'react'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { db } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { SimpleChart } from '@/components/Charts/SimpleChart'
import type { UserDashboardStats } from '@/types'
import { Flame, Clock, TrendingUp, Activity, Target, Award } from 'lucide-react'

export function Dashboard() {
  const { user } = useInstantAuth()
  const [stats, setStats] = useState<UserDashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return

    const loadStats = async () => {
      try {
        setLoading(true)
        setError(null)
        const dashboardStats = await db.getUserDashboardStats(user.id)
        setStats(dashboardStats)
      } catch (err) {
        console.error('Error loading dashboard stats:', err)
        setError('Failed to load dashboard data. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [user])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    }
  }

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: 'numeric', 
      minute: '2-digit' 
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-navy py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20">
            <div className="text-cyan-600 dark:text-cyan-300 text-xl">Loading your dashboard...</div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-navy py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20">
            <div className="text-red-600 dark:text-red-400 text-xl mb-4">{error}</div>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-cyan-400 text-[#041128] rounded-lg hover:bg-cyan-300"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-navy py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20">
            <div className="text-gray-700 dark:text-slate-100/80 text-xl mb-4">No data available yet</div>
            <p className="text-gray-600 dark:text-slate-100/60">Complete your first transition to see your progress!</p>
          </div>
        </div>
      </div>
    )
  }

  const thisWeekCount = stats.weekly_stats.reduce((sum, day) => sum + day.count, 0)
  const benefitsMessage = thisWeekCount >= 7 
    ? "Excellent consistency! You're building strong boundaries."
    : thisWeekCount >= 4
    ? "Great progress! Keep up the momentum."
    : thisWeekCount >= 1
    ? "You're getting started! Every transition counts."
    : "Start your first transition to begin tracking your progress."

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-navy py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Your Progress</h1>
          <p className="text-gray-700 dark:text-slate-100/80">Track your journey and see how transitions are benefiting your life</p>
        </div>

        {/* Hero Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border border-gray-200 dark:border-cyan-200/20 bg-white dark:bg-white/10 backdrop-blur-lg shadow-lg dark:shadow-2xl dark:shadow-black/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600 dark:text-slate-100/60 mb-1">Current Streak</div>
                  <div className="text-4xl font-bold text-gray-900 dark:text-white">{stats.streak.current_streak}</div>
                  <div className="text-xs text-gray-600 dark:text-slate-100/60 mt-1">days</div>
                </div>
                <Flame className="w-12 h-12 text-cyan-400" />
              </div>
              {stats.streak.longest_streak > stats.streak.current_streak && (
                <div className="mt-4 text-xs text-slate-100/60">
                  Best: {stats.streak.longest_streak} days
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border border-gray-200 dark:border-cyan-200/20 bg-white dark:bg-white/10 backdrop-blur-lg shadow-lg dark:shadow-2xl dark:shadow-black/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600 dark:text-slate-100/60 mb-1">Total Time</div>
                  <div className="text-4xl font-bold text-gray-900 dark:text-white">{formatTime(stats.total_time_seconds)}</div>
                  <div className="text-xs text-gray-600 dark:text-slate-100/60 mt-1">meditating</div>
                </div>
                <Clock className="w-12 h-12 text-cyan-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200 dark:border-cyan-200/20 bg-white dark:bg-white/10 backdrop-blur-lg shadow-lg dark:shadow-2xl dark:shadow-black/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600 dark:text-slate-100/60 mb-1">This Week</div>
                  <div className="text-4xl font-bold text-gray-900 dark:text-white">{thisWeekCount}</div>
                  <div className="text-xs text-gray-600 dark:text-slate-100/60 mt-1">transitions</div>
                </div>
                <Activity className="w-12 h-12 text-cyan-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Chart */}
        <Card className="border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30 mb-8">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">Weekly Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <SimpleChart
              data={{
                labels: stats.weekly_stats.map(day => formatDate(day.date)),
                datasets: [
                  {
                    label: 'Enter',
                    data: stats.weekly_stats.map(day => day.enter_count),
                    backgroundColor: 'rgba(34, 211, 238, 0.6)',
                    borderColor: 'rgb(34, 211, 238)'
                  },
                  {
                    label: 'Exit',
                    data: stats.weekly_stats.map(day => day.exit_count),
                    backgroundColor: 'rgba(6, 182, 212, 0.6)',
                    borderColor: 'rgb(6, 182, 212)'
                  }
                ]
              }}
              type="bar"
              height={200}
            />
          </CardContent>
        </Card>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Enter/Exit Breakdown */}
          <Card className="border border-gray-200 dark:border-cyan-200/20 bg-white dark:bg-white/10 backdrop-blur-lg shadow-lg dark:shadow-2xl dark:shadow-black/30">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">Transition Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700 dark:text-slate-100/80">Enter Transitions</span>
                    <span className="text-gray-900 dark:text-white font-semibold">{stats.transition_breakdown.enter_count}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-dark-section rounded-full h-3">
                    <div
                      className="bg-cyan-400 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${stats.transition_breakdown.enter_percentage}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700 dark:text-slate-100/80">Exit Transitions</span>
                    <span className="text-gray-900 dark:text-white font-semibold">{stats.transition_breakdown.exit_count}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-dark-section rounded-full h-3">
                    <div
                      className="bg-cyan-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${stats.transition_breakdown.exit_percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Most Used Rituals */}
          <Card className="border border-gray-200 dark:border-cyan-200/20 bg-white dark:bg-white/10 backdrop-blur-lg shadow-lg dark:shadow-2xl dark:shadow-black/30">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">Most Used Rituals</CardTitle>
            </CardHeader>
            <CardContent>
              {stats.most_used_rituals.length > 0 ? (
                <div className="space-y-3">
                  {stats.most_used_rituals.map((ritual, index) => (
                    <div key={ritual.ritual_id} className="flex items-center justify-between p-3 bg-gray-100 dark:bg-dark-section/50 rounded-lg">
                        <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-cyan-100 dark:bg-cyan-400/20 flex items-center justify-center text-cyan-700 dark:text-cyan-300 font-bold text-sm">
                          {index + 1}
                        </div>
                        <div>
                          <div className="text-gray-900 dark:text-white font-medium">{ritual.ritual_title}</div>
                          <div className="text-xs text-gray-600 dark:text-slate-100/60 capitalize">{ritual.ritual_kind}</div>
                        </div>
                      </div>
                      <div className="text-cyan-600 dark:text-cyan-300 font-semibold">{ritual.usage_count}x</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-600 dark:text-slate-100/60">
                  No rituals used yet
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Benefits Insights */}
        <Card className="border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30 mb-8">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              How It's Helping
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-gray-700 dark:text-slate-100/80 text-lg">{benefitsMessage}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="p-4 bg-gray-100 dark:bg-dark-section/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-5 h-5 text-cyan-400" />
                    <span className="text-gray-900 dark:text-white font-semibold">Consistency</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-slate-100/60">
                    {stats.streak.current_streak > 0 
                      ? `You've maintained a ${stats.streak.current_streak}-day streak!`
                      : 'Start building your streak today.'}
                  </p>
                </div>
                
                <div className="p-4 bg-gray-100 dark:bg-dark-section/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5 text-cyan-400" />
                    <span className="text-white font-semibold">Time Invested</span>
                  </div>
                  <p className="text-sm text-slate-100/60">
                    You've spent {formatTime(stats.total_time_seconds)} focusing on your well-being.
                  </p>
                </div>
                
                <div className="p-4 bg-gray-100 dark:bg-dark-section/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-5 h-5 text-cyan-400" />
                    <span className="text-white font-semibold">Progress</span>
                  </div>
                  <p className="text-sm text-slate-100/60">
                    {stats.total_transitions} total transitions completed.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
          <Card className="border border-gray-200 dark:border-cyan-200/20 bg-white dark:bg-white/10 backdrop-blur-lg shadow-lg dark:shadow-2xl dark:shadow-black/30">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recent_activity.length > 0 ? (
              <div className="space-y-3">
                {stats.recent_activity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-100 dark:bg-dark-section/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${activity.ritual_kind === 'enter' ? 'bg-cyan-500 dark:bg-cyan-400' : 'bg-cyan-600 dark:bg-cyan-500'}`} />
                      <div>
                        <div className="text-gray-900 dark:text-white">
                          {activity.ritual_title || `${activity.ritual_kind} transition`}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-slate-100/60">
                          {formatDateTime(activity.completed_at)}
                        </div>
                      </div>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded capitalize ${activity.ritual_kind === 'enter' ? 'bg-cyan-100 dark:bg-cyan-400/20 text-cyan-700 dark:text-cyan-300' : 'bg-cyan-100 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300'}`}>
                      {activity.ritual_kind}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
                <div className="text-center py-8 text-gray-600 dark:text-slate-100/60">
                  No recent activity
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

