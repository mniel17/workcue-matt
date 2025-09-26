import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import type { MemberAnalyticsDaily } from '@/types'

interface MemberAnalyticsTableProps {
  memberAnalytics: MemberAnalyticsDaily[]
}

// Local summary type for grouping and sorting
type MemberSummary = {
  user_id: string
  display_name: string | null
  total_enter: number
  total_exit: number
  total_time: number
  days_active: number
  enter_rituals: Set<string>
  exit_rituals: Set<string>
  last_activity: string
}

// Only allow sorting by these fields from the summary
type SortableMemberSummaryField = keyof Pick<
  MemberSummary,
  'display_name' | 'total_enter' | 'total_exit' | 'total_time' | 'days_active' | 'last_activity'
>

export function MemberAnalyticsTable({ memberAnalytics }: MemberAnalyticsTableProps) {
  const [sortField, setSortField] = useState<SortableMemberSummaryField>('last_activity')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  // Group analytics by member
  const memberGroups = memberAnalytics.reduce((acc, analytics) => {
    const key = analytics.user_id
    if (!acc[key]) {
      acc[key] = {
        user_id: analytics.user_id,
        display_name: analytics.display_name,
        total_enter: 0,
        total_exit: 0,
        total_time: 0,
        days_active: 0,
        enter_rituals: new Set<string>(),
        exit_rituals: new Set<string>(),
        last_activity: analytics.date
      }
    }
    
    acc[key].total_enter += analytics.enter_transitions
    acc[key].total_exit += analytics.exit_transitions
    acc[key].total_time += analytics.total_ritual_time_seconds
    acc[key].days_active += 1
    analytics.enter_ritual_titles.forEach(title => acc[key].enter_rituals.add(title))
    analytics.exit_ritual_titles.forEach(title => acc[key].exit_rituals.add(title))
    
    if (analytics.date > acc[key].last_activity) {
      acc[key].last_activity = analytics.date
    }
    
    return acc
  }, {} as Record<string, MemberSummary>)

  const sortedMembers = Object.values(memberGroups).sort((a, b) => {
    let aValue: any = a[sortField]
    let bValue: any = b[sortField]
    
    if (sortField === 'display_name') {
      aValue = a.display_name || 'Unknown'
      bValue = b.display_name || 'Unknown'
    }
    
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

  const handleSort = (field: SortableMemberSummaryField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const SortIcon = ({ field }: { field: SortableMemberSummaryField }) => {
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Member Activity Summary</CardTitle>
      </CardHeader>
      <CardContent>
        {sortedMembers.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No member activity data for the selected time range
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('display_name')}
                  >
                    <div className="flex items-center gap-2">
                      Member
                      <SortIcon field="display_name" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('total_enter')}
                  >
                    <div className="flex items-center gap-2">
                      Enter
                      <SortIcon field="total_enter" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('total_exit')}
                  >
                    <div className="flex items-center gap-2">
                      Exit
                      <SortIcon field="total_exit" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('total_time')}
                  >
                    <div className="flex items-center gap-2">
                      Total Time
                      <SortIcon field="total_time" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('days_active')}
                  >
                    <div className="flex items-center gap-2">
                      Days Active
                      <SortIcon field="days_active" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('last_activity')}
                  >
                    <div className="flex items-center gap-2">
                      Last Activity
                      <SortIcon field="last_activity" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rituals Used
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedMembers.map((member) => (
                  <tr key={member.user_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {member.display_name || 'Unknown User'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {member.total_enter}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {member.total_exit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDuration(member.total_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {member.days_active}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(member.last_activity).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="space-y-1">
                        {Array.from(member.enter_rituals).length > 0 && (
                          <div>
                            <span className="text-xs text-green-600 font-medium">Enter:</span>
                            <div className="text-xs text-gray-600">
                              {Array.from(member.enter_rituals).slice(0, 2).join(', ')}
                              {Array.from(member.enter_rituals).length > 2 && ` +${Array.from(member.enter_rituals).length - 2} more`}
                            </div>
                          </div>
                        )}
                        {Array.from(member.exit_rituals).length > 0 && (
                          <div>
                            <span className="text-xs text-red-600 font-medium">Exit:</span>
                            <div className="text-xs text-gray-600">
                              {Array.from(member.exit_rituals).slice(0, 2).join(', ')}
                              {Array.from(member.exit_rituals).length > 2 && ` +${Array.from(member.exit_rituals).length - 2} more`}
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}


