import { useState, useEffect } from 'react'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { db } from '@/lib/supabase'
import { Button } from '@/components/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import type { Profile } from '@/types'

interface UserWithEmail extends Profile {
  email?: string
}

export function UserManagement() {
  const { profile } = useInstantAuth()
  const [users, setUsers] = useState<UserWithEmail[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    if (profile?.role === 'admin') {
      loadUsers()
    }
  }, [profile])

  const loadUsers = async () => {
    try {
      setLoading(true)
      setError('')
      const userData = await db.getAllUsers()
      setUsers(userData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const updateUserRole = async (userId: string, newRole: 'default' | 'admin' | 'org_owner') => {
    try {
      setUpdating(userId)
      await db.updateUserRole(userId, newRole)
      
      // Update local state
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user role')
    } finally {
      setUpdating(null)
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
            <p className="mt-4 text-gray-600">Loading users...</p>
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
                Error Loading Users
              </h2>
              <p className="text-gray-600 mb-6">{error}</p>
              <Button onClick={loadUsers} variant="primary">
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 px-4">
      <div className="max-w-6xl mx-auto">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">All Users ({users.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {users.length === 0 ? (
              <div className="text-center py-8 px-4">
                <p className="text-gray-600">No users found</p>
              </div>
            ) : (
              <div className="space-y-3 p-4">
                {users.map((user) => (
                  <div key={user.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                    {/* Mobile-first card layout */}
                    <div className="space-y-3">
                      {/* User info */}
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 truncate">
                            {user.display_name || 'No name'}
                          </div>
                          <div className="text-sm text-gray-500 truncate">
                            ID: {user.id.slice(0, 8)}...
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            Joined {new Date(user.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="ml-3 flex-shrink-0">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            user.role === 'admin' 
                              ? 'bg-red-100 text-red-800' 
                              : user.role === 'org_owner'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {user.role === 'org_owner' ? 'Org Owner' : user.role}
                          </span>
                        </div>
                      </div>
                      
                      {/* Role buttons */}
                      <div className="flex flex-wrap gap-2">
                        {['default', 'admin', 'org_owner'].map((role) => (
                          <Button
                            key={role}
                            size="sm"
                            variant={user.role === role ? "primary" : "outline"}
                            onClick={() => updateUserRole(user.id, role as any)}
                            disabled={updating === user.id}
                            className={`text-xs flex-1 min-w-0 ${
                              user.role === role 
                                ? '' 
                                : role === 'admin'
                                ? 'text-red-600 border-red-300 hover:bg-red-50'
                                : role === 'org_owner'
                                ? 'text-purple-600 border-purple-300 hover:bg-purple-50'
                                : 'text-gray-600 border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {updating === user.id && user.role === role 
                              ? 'Updating...' 
                              : role === 'org_owner' 
                              ? 'Org Owner' 
                              : role}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
