import { useState, useEffect } from 'react'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { useInstantRituals } from '@/hooks/useInstantRituals'
import { useInstantNotifications } from '@/hooks/useInstantNotifications'
import { usePushNotifications } from '@/hooks/usePushNotifications'
import { useInstantOrganizations } from '@/hooks/useInstantOrganizations'
import { Button } from '@/components/Button'
import { InstallPWA } from '@/components/InstallPWA'
import { db } from '@/lib/supabase'
import { instantCache, cacheKeys } from '@/lib/instantCache'
import type { Profile, Ritual, Organization } from '@/types'

export function Profile() {
  const { user, profile, loading: authLoading, refreshProfile } = useInstantAuth()
  const { rituals } = useInstantRituals()
  const { 
    permission, 
    requestPermission 
  } = useInstantNotifications(user?.id)
  const { 
    isSupported, 
    subscription, 
    isSubscribing,
    subscribe, 
    testNotification: testPushNotification 
  } = usePushNotifications()
  const { joinOrganization } = useInstantOrganizations()
  
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [formData, setFormData] = useState({
    display_name: '',
    preferred_enter_ritual_id: '',
    preferred_exit_ritual_id: ''
  })
  const [originalData, setOriginalData] = useState({
    display_name: '',
    preferred_enter_ritual_id: '',
    preferred_exit_ritual_id: ''
  })
  const [orgCode, setOrgCode] = useState('')
  const [isJoiningOrg, setIsJoiningOrg] = useState(false)
  const [currentOrganization, setCurrentOrganization] = useState<Organization | null>(null)
  const [isLeavingOrg, setIsLeavingOrg] = useState(false)

  // Initialize form data when profile loads
  useEffect(() => {
    if (profile) {
      const initialData = {
        display_name: profile.display_name || '',
        preferred_enter_ritual_id: profile.preferred_enter_ritual_id || '',
        preferred_exit_ritual_id: profile.preferred_exit_ritual_id || ''
      }
      setFormData(initialData)
      setOriginalData(initialData)
    }
  }, [profile])

  // Load organization details when user has organization_id
  useEffect(() => {
    const loadOrganizationDetails = async () => {
      if (profile?.organization_id) {
        try {
          const org = await db.getOrganizationById(profile.organization_id)
          setCurrentOrganization(org)
        } catch (error) {
          console.error('Error loading organization details:', error)
          setCurrentOrganization(null)
        }
      } else {
        setCurrentOrganization(null)
      }
    }

    loadOrganizationDetails()
  }, [profile?.organization_id])


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  // Check if there are any changes
  const hasChanges = () => {
    return Object.keys(formData).some(key => 
      formData[key as keyof typeof formData] !== originalData[key as keyof typeof originalData]
    )
  }

  const handleJoinOrganization = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgCode.trim()) return

    setIsJoiningOrg(true)
    setSaveMessage('')

    try {
      const result = await joinOrganization(orgCode.trim().toUpperCase())
      if (result.success) {
        setSaveMessage('Successfully joined organization!')
        setOrgCode('')
        // Refresh profile to get updated organization info without full reload
        await refreshProfile()
      } else {
        setSaveMessage(result.message || 'Failed to join organization')
      }
    } catch (error) {
      console.error('Error joining organization:', error)
      setSaveMessage('Failed to join organization. Please check the code and try again.')
    } finally {
      setIsJoiningOrg(false)
    }
  }

  const handleLeaveOrganization = async () => {
    if (!user || !profile?.organization_id) return

    if (!confirm('Are you sure you want to leave this organization? This action cannot be undone.')) {
      return
    }

    setIsLeavingOrg(true)
    setSaveMessage('')

    try {
      await db.leaveOrganization(user.id)
      setSaveMessage('Successfully left organization!')
      setCurrentOrganization(null)
      // Refresh profile to get updated organization info without full reload
      await refreshProfile()
    } catch (error) {
      console.error('Error leaving organization:', error)
      setSaveMessage('Failed to leave organization. Please try again.')
    } finally {
      setIsLeavingOrg(false)
    }
  }

  const handleEnableNotifications = async () => {
    if (!isSupported) {
      setSaveMessage('Push notifications are not supported in this browser.')
      return
    }

    try {
      // First request permission
      const newPermission = await requestPermission()
      if (newPermission !== 'granted') {
        setSaveMessage('Notification permission was denied. Please enable notifications in your browser settings.')
        return
      }

      // Then set up push subscription
      await subscribe()
      setSaveMessage('Notifications enabled successfully!')
      
      // Clear message after 3 seconds
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (error) {
      console.error('Error enabling notifications:', error)
      setSaveMessage('Failed to enable notifications. Please try again.')
    }
  }


  const handleSave = async () => {
    if (!user || !profile) return

    setIsSaving(true)
    setSaveMessage('')

    try {
      // Update profile
      const updatedProfile = await db.updateProfile(user.id, {
        display_name: formData.display_name || undefined,
        preferred_enter_ritual_id: formData.preferred_enter_ritual_id || undefined,
        preferred_exit_ritual_id: formData.preferred_exit_ritual_id || undefined
      })

      // Update cache
      instantCache.set(cacheKeys.profile(user.id), updatedProfile)
      localStorage.setItem('profile', JSON.stringify(updatedProfile))

      setSaveMessage('Profile updated successfully!')
      
      // Update original data to reflect saved state
      setOriginalData(formData)
      
      // Clear message after 3 seconds
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (error) {
      console.error('Error updating profile:', error)
      setSaveMessage('Failed to update profile. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }


  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Profile not found</p>
        </div>
      </div>
    )
  }

  const enterRituals = rituals.filter(r => r.kind === 'enter')
  const exitRituals = rituals.filter(r => r.kind === 'exit')

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile & Settings</h1>
          <p className="mt-2 text-gray-600">
            Manage your profile information and app preferences
          </p>
        </div>

        {/* Save Message */}
        {saveMessage && (
          <div className={`mb-6 p-4 rounded-md ${
            saveMessage.toLowerCase().includes('success')
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {saveMessage}
          </div>
        )}

        <div className="space-y-6">
          {/* Email (read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
            />
            <p className="mt-1 text-xs text-gray-500">
              Email cannot be changed
            </p>
          </div>

          {/* Display Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Display Name
            </label>
            <input
              type="text"
              name="display_name"
              value={formData.display_name}
              onChange={handleInputChange}
              placeholder="Enter your display name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Role (read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role
            </label>
            <input
              type="text"
              value={profile.role}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 capitalize"
            />
          </div>

          {/* Member Since */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Member Since
            </label>
            <input
              type="text"
              value={new Date(profile.created_at).toLocaleDateString()}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
            />
          </div>

          {/* Preferred Enter Ritual */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Enter Ritual
            </label>
            <select
              name="preferred_enter_ritual_id"
              value={formData.preferred_enter_ritual_id}
              onChange={handleInputChange}
              disabled={false}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
            >
              <option value="">Select a ritual...</option>
              {enterRituals.map((ritual: Ritual) => (
                <option key={ritual.id} value={ritual.id}>
                  {ritual.title}
                </option>
              ))}
            </select>
            {/* Loading state removed to match available hook return type */}
          </div>

          {/* Preferred Exit Ritual */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Exit Ritual
            </label>
            <select
              name="preferred_exit_ritual_id"
              value={formData.preferred_exit_ritual_id}
              onChange={handleInputChange}
              disabled={false}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
            >
              <option value="">Select a ritual...</option>
              {exitRituals.map((ritual: Ritual) => (
                <option key={ritual.id} value={ritual.id}>
                  {ritual.title}
                </option>
              ))}
            </select>
          </div>



          {/* Notification Permission Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Push Notifications
            </label>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">
                  {!isSupported && '❌ Not supported in this browser'}
                  {isSupported && permission === 'granted' && subscription && '✅ Notifications are fully enabled'}
                  {isSupported && permission === 'granted' && !subscription && '⚠️ Permission granted but setup incomplete'}
                  {isSupported && permission === 'denied' && '❌ Notifications are blocked'}
                  {isSupported && permission === 'default' && '⚠️ Permission not requested yet'}
                </p>
                {isSupported && permission === 'granted' && subscription && (
                  <p className="text-xs text-gray-500 mt-1">
                    You'll receive reminders and can test notifications below
                  </p>
                )}
              </div>
              <div className="flex space-x-2">
                {isSupported && (permission !== 'granted' || !subscription) && (
                  <Button 
                    onClick={handleEnableNotifications} 
                    variant="primary"
                    disabled={isSubscribing}
                  >
                    {isSubscribing ? 'Setting up...' : 'Enable Notifications'}
                  </Button>
                )}
                {isSupported && permission === 'granted' && subscription && (
                  <Button onClick={testPushNotification} variant="outline">
                    Test Notification
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Organization */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Organization
            </label>
            {profile.organization_id ? (
              <div>
                <div className="text-sm text-gray-700 mb-1">
                  {currentOrganization?.name || 'Organization'}
                </div>
                <button
                  onClick={handleLeaveOrganization}
                  disabled={isLeavingOrg}
                  className="text-sm text-red-600 hover:text-red-700 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLeavingOrg ? 'Leaving...' : 'Leave Organization'}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="text-sm text-gray-600 mb-2">
                    Join an organization to connect with your team
                  </p>
                  <form onSubmit={handleJoinOrganization} className="flex space-x-2">
                    <input
                      type="text"
                      value={orgCode}
                      onChange={(e) => setOrgCode(e.target.value.toUpperCase())}
                      placeholder="Enter 6-digit code"
                      maxLength={6}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-center"
                    />
                    <Button
                      type="submit"
                      disabled={isJoiningOrg || orgCode.length !== 6}
                      size="sm"
                    >
                      {isJoiningOrg ? 'Joining...' : 'Join'}
                    </Button>
                  </form>
                  <p className="mt-1 text-xs text-gray-500">
                    Ask your supervisor for the organization code
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* PWA Install Section */}
          <div className="mt-6">
            <InstallPWA />
          </div>

        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-end">
          <Button
            onClick={handleSave}
            disabled={!hasChanges() || isSaving}
            className="px-8"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  )
}
