import { useState, useEffect } from 'react'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { useInstantOrganizations, useOrganizationMembers, useOrganizationAnalytics } from '@/hooks/useInstantOrganizations'
import { Button } from '@/components/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { OrganizationAnalytics } from '@/components/Analytics/OrganizationAnalytics'
import { OrganizationPageSkeleton } from '@/components/Skeleton'
import type { Organization } from '@/types'

// Basic test
console.log('Organization.tsx file loaded')
;(window as any).DEBUG_ORG = true

export function Organization() {
  console.debug('[OrgPage] Organization component mounted')
  const { user, profile } = useInstantAuth()
  console.debug('[OrgPage] User and profile loaded:', { userId: user?.id, profileRole: profile?.role })
  
  const { organizations, loading: orgsLoading, createOrganization } = useInstantOrganizations()
  console.debug('[OrgPage] Organizations loaded:', { count: organizations.length, loading: orgsLoading })
  
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [orgName, setOrgName] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [message, setMessage] = useState('')
  const [activeTab, setActiveTab] = useState<'members' | 'analytics'>('members')

  console.debug('[OrgPage] About to call useOrganizationMembers with selectedOrg:', selectedOrg?.id)
  const { 
    members, 
    loading: membersLoading, 
    removeMember 
  } = useOrganizationMembers(selectedOrg?.id || null)
  console.debug('[OrgPage] Members loaded:', { count: members.length, loading: membersLoading })

  console.debug('[OrgPage] About to call useOrganizationAnalytics with selectedOrg:', selectedOrg?.id)
  const { 
    analytics
  } = useOrganizationAnalytics(selectedOrg?.id || null)
  console.debug('[OrgPage] Analytics loaded:', analytics)

  // Debug logging
  console.debug('[OrgPage] Selected org:', selectedOrg?.id, selectedOrg?.name)
  console.debug('[OrgPage] Analytics data:', analytics)

  // Auto-select the first organization when organizations load
  useEffect(() => {
    if (!selectedOrg && organizations.length > 0) {
      setSelectedOrg(organizations[0])
      console.debug('[OrgPage] Auto-selected first organization:', organizations[0]?.id)
    }
  }, [organizations, selectedOrg])

  const handleCreateOrganization = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgName.trim()) return

    setIsCreating(true)
    setMessage('')

    try {
      console.debug('[OrgPage] Submitting create organization', { orgName })
      const result = await createOrganization(orgName.trim())
      console.debug('[OrgPage] Create organization result', result)
      setMessage(`Organization created successfully! Code: ${result.organization_code}`)
      setOrgName('')
      setShowCreateForm(false)
      const justCreated = organizations.find(org => org.id === result.organization_id) || null
      if (!justCreated) {
        console.warn('[OrgPage] Newly created org not found in current organizations list; will rely on refresh')
      }
      setSelectedOrg(justCreated)
    } catch (error) {
      console.error('Error creating organization:', error)
      setMessage('Failed to create organization. Please try again.')
    } finally {
      setIsCreating(false)
    }
  }

  // No role updates; role is implied: supervisor if member.user_id === selectedOrg.supervisor_id, else member

  const handleRemoveMember = async (memberId: string) => {
    if (!selectedOrg) return

    if (!confirm('Are you sure you want to remove this member?')) return

    try {
      await removeMember(memberId)
      setMessage('Member removed successfully!')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Error removing member:', error)
      setMessage('Failed to remove member. Please try again.')
    }
  }

  if (orgsLoading) {
    return <OrganizationPageSkeleton />
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Organizations</h1>
          <p className="mt-2 text-gray-600">
            Manage your organizations and track team member activity
          </p>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-md ${
            message.includes('successfully') 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Organizations List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Your Organizations
                  <Button
                    onClick={() => setShowCreateForm(true)}
                    size="sm"
                  >
                    Create New
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {showCreateForm && (
                  <form onSubmit={handleCreateOrganization} className="mb-4 p-4 bg-gray-50 rounded-md">
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder="Organization name"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        required
                      />
                      <div className="flex space-x-2">
                        <Button
                          type="submit"
                          disabled={isCreating}
                          size="sm"
                          className="flex-1"
                        >
                          {isCreating ? 'Creating...' : 'Create'}
                        </Button>
                        <Button
                          type="button"
                          onClick={() => {
                            setShowCreateForm(false)
                            setOrgName('')
                          }}
                          variant="outline"
                          size="sm"
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {organizations.length === 0 ? (
                    <p className="text-gray-500 text-sm">No organizations yet</p>
                  ) : (
                    organizations.map((org) => (
                      <div
                        key={org.id}
                        onClick={() => setSelectedOrg(org)}
                        className={`p-3 rounded-md cursor-pointer transition-colors ${
                          selectedOrg?.id === org.id
                            ? 'bg-primary-50 border border-primary-200'
                            : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                      >
                        <div className="font-medium text-gray-900">{org.name}</div>
                        <div className="text-sm text-gray-500">Code: {org.code}</div>
                        <div className="text-xs text-gray-400">
                          Created {new Date(org.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Organization Details */}
          <div className="lg:col-span-2">
            {selectedOrg ? (
              <div className="space-y-6">
                {/* Organization Info */}
                <Card>
                  <CardHeader>
                    <CardTitle>{selectedOrg.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Organization Code</label>
                        <div className="mt-1 p-2 bg-gray-100 rounded-md font-mono text-lg">
                          {selectedOrg.code}
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Share this code with employees to join your organization
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Created</label>
                        <div className="mt-1 p-2 bg-gray-100 rounded-md">
                          {new Date(selectedOrg.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Supervisor</label>
                        <div className="mt-1 p-2 bg-gray-100 rounded-md">
                          {(() => {
                            const supervisor = members.find(m => m.user_id === selectedOrg.supervisor_id)
                            if (supervisor) {
                              return supervisor.display_name || 'Unknown User'
                            }
                            // Fallback: if current user created the org, they are supervisor
                            if (user && user.id === selectedOrg.supervisor_id) {
                              return profile?.display_name || 'You'
                            }
                            return 'Unknown'
                          })()}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Basic Analytics Summary */}
                {analytics && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Quick Overview (Last 7 Days)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-primary-600">
                            {analytics.total_members}
                          </div>
                          <div className="text-sm text-gray-600">Total Members</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {analytics.active_members_7d}
                          </div>
                          <div className="text-sm text-gray-600">Active Members</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {analytics.total_transitions_7d}
                          </div>
                          <div className="text-sm text-gray-600">Total Transitions</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600">
                            {analytics.avg_transitions_per_member}
                          </div>
                          <div className="text-sm text-gray-600">Avg per Member</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Tabs */}
                <Card>
                  <CardHeader>
                    <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                      <button
                        onClick={() => setActiveTab('members')}
                        className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                          activeTab === 'members'
                            ? 'bg-white text-primary-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        Members
                      </button>
                      <button
                        onClick={() => setActiveTab('analytics')}
                        className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                          activeTab === 'analytics'
                            ? 'bg-white text-primary-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        Analytics
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {activeTab === 'members' ? (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Team Members</h3>
                        {membersLoading ? (
                          <div className="text-center py-4">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                            <p className="mt-2 text-gray-600">Loading members...</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {members.length === 0 ? (
                              <p className="text-gray-500 text-center py-4">No members yet</p>
                            ) : (
                              members.map((member) => (
                                <div key={member.user_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                                  <div className="flex-1">
                                    <div className="font-medium text-gray-900">
                                      {member.display_name || 'Unknown User'}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {selectedOrg && member.user_id === selectedOrg.supervisor_id ? 'supervisor' : 'member'}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                      Joined {new Date(member.joined_at).toLocaleDateString()}
                                    </div>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Button
                                      onClick={() => handleRemoveMember(member.user_id)}
                                      variant="outline"
                                      size="sm"
                                      className="text-red-600 hover:text-red-700"
                                    >
                                      Remove
                                    </Button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <OrganizationAnalytics organization={selectedOrg} />
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Organization</h3>
                  <p className="text-gray-600">
                    Choose an organization from the list to view details and manage members
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
