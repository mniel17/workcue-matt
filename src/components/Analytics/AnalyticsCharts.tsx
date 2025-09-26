import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { SimpleChart } from '@/components/Charts/SimpleChart'
import type { OrganizationAnalyticsDaily } from '@/types'

interface AnalyticsChartsProps {
  analytics: OrganizationAnalyticsDaily[]
}

export function AnalyticsCharts({ analytics }: AnalyticsChartsProps) {
  // Handle empty data
  if (!analytics || analytics.length === 0) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Daily Transitions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-gray-500">
              No data available
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Active Members</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-gray-500">
              No data available
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Prepare data for charts - ensure chronological order (oldest to newest)
  const chartData = analytics
    .sort((a, b) => a.date.localeCompare(b.date)) // Ensure chronological order
    .map(day => ({
      date: new Date(day.date + 'T00:00:00').toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      }),
      enter: day.total_enter_transitions,
      exit: day.total_exit_transitions,
      activeMembers: day.unique_active_members
    }))

  const transitionChartData = {
    labels: chartData.map(d => d.date),
    datasets: [
      {
        label: 'Enter Transitions',
        data: chartData.map(d => d.enter),
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.1
      },
      {
        label: 'Exit Transitions',
        data: chartData.map(d => d.exit),
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.1
      }
    ]
  }

  const memberChartData = {
    labels: chartData.map(d => d.date),
    datasets: [
      {
        label: 'Active Members',
        data: chartData.map(d => d.activeMembers),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.1
      }
    ]
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Transitions Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Transitions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <SimpleChart
              data={transitionChartData}
              type="line"
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: false,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      stepSize: 1
                    }
                  }
                }
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Active Members Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Active Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <SimpleChart
              data={memberChartData}
              type="line"
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: false,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      stepSize: 1
                    }
                  }
                }
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
