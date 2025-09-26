import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { SimpleChart } from '@/components/Charts/SimpleChart'
import type { RitualUsageStats as RitualUsageStatsType } from '@/types'

interface RitualUsageStatsProps {
  ritualStats: RitualUsageStatsType[]
}

export function RitualUsageStats({ ritualStats }: RitualUsageStatsProps) {
  const [sortField, setSortField] = useState<keyof RitualUsageStatsType>('usage_count')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  const sortedStats = [...ritualStats].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue)
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue
    }
    
    return 0
  })

  const handleSort = (field: keyof RitualUsageStatsType) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  const SortIcon = ({ field }: { field: keyof RitualUsageStatsType }) => {
    if (sortField !== field) {
      return (
        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      )
    }
    
    return sortDirection === 'asc' ? (
      <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    )
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    return `${minutes}m`
  }

  // Prepare data for charts
  const topRituals = sortedStats.slice(0, 10)
  const chartData = topRituals.length > 0 ? {
    labels: topRituals.map(ritual => ritual.ritual_title),
    datasets: [
      {
        label: 'Usage Count',
        data: topRituals.map(ritual => ritual.usage_count),
        backgroundColor: topRituals.map((_, index) => 
          index % 2 === 0 ? 'rgba(59, 130, 246, 0.8)' : 'rgba(34, 197, 94, 0.8)'
        ),
        borderColor: topRituals.map((_, index) => 
          index % 2 === 0 ? 'rgb(59, 130, 246)' : 'rgb(34, 197, 94)'
        ),
        borderWidth: 1
      }
    ]
  } : null

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Usage Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Top Rituals by Usage</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <SimpleChart
              data={chartData}
              type="bar"
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false
                  }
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

      {/* Detailed Stats Table */}
      <Card>
        <CardHeader>
          <CardTitle>Ritual Usage Details</CardTitle>
        </CardHeader>
        <CardContent>
          {sortedStats.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No ritual usage data for the selected time range
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th 
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('ritual_title')}
                    >
                      <div className="flex items-center gap-2">
                        Ritual
                        <SortIcon field="ritual_title" />
                      </div>
                    </th>
                    <th 
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('ritual_kind')}
                    >
                      <div className="flex items-center gap-2">
                        Type
                        <SortIcon field="ritual_kind" />
                      </div>
                    </th>
                    <th 
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('usage_count')}
                    >
                      <div className="flex items-center gap-2">
                        Uses
                        <SortIcon field="usage_count" />
                      </div>
                    </th>
                    <th 
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('unique_users')}
                    >
                      <div className="flex items-center gap-2">
                        Users
                        <SortIcon field="unique_users" />
                      </div>
                    </th>
                    <th 
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('avg_duration_seconds')}
                    >
                      <div className="flex items-center gap-2">
                        Duration
                        <SortIcon field="avg_duration_seconds" />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sortedStats.map((ritual) => (
                    <tr key={ritual.ritual_id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {ritual.ritual_title}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          ritual.ritual_kind === 'enter' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {ritual.ritual_kind}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {ritual.usage_count}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {ritual.unique_users}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatDuration(ritual.avg_duration_seconds)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
