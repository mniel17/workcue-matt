import { useState } from 'react'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { useInstantNotifications } from '@/hooks/useInstantNotifications'
import { usePushNotifications } from '@/hooks/usePushNotifications'
import { useInstantRituals } from '@/hooks/useInstantRituals'
import { Button } from '@/components/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { TimeInput } from '@/components/TimeInput'
import { utcTimeToLocal } from '@/lib/timezone'
import { db } from '@/lib/supabase'

export function Notify() {
  const { user } = useInstantAuth()
  const { 
    notifications, 
    scheduleNotification, 
    deleteNotification,
    refreshNotifications,
    permission,
    requestPermission
  } = useInstantNotifications(user?.id)
  const { 
    isSupported, 
    subscription, 
    isSubscribing,
    subscribe
  } = usePushNotifications()
  const { rituals } = useInstantRituals()
  
  const [showForm, setShowForm] = useState(false)
  const [editingNotification, setEditingNotification] = useState<any>(null)
  const [isTogglingAll, setIsTogglingAll] = useState(false)
  const [inlineEditingId, setInlineEditingId] = useState<string | null>(null)
  const [inlineEditData, setInlineEditData] = useState({
    title: '',
    ritualId: '',
    hour: '9',
    minute: '0',
    days: [1, 2, 3, 4, 5]
  })
  const [formData, setFormData] = useState({
    title: '',
    ritualId: '',
    hour: '9',
    minute: '0',
    days: [1, 2, 3, 4, 5] // Monday to Friday
  })

  // Check if all notifications are active
  const allNotificationsActive = notifications.length > 0 && notifications.every(n => n.is_active)
  const hasNotifications = notifications.length > 0

  const daysOfWeek = [
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
    { value: 7, label: 'Sunday' }
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) return

    // Check if push notifications are supported and set up
    if (!isSupported) {
      alert('Push notifications are not supported in this browser. Please use a modern browser like Chrome, Firefox, or Safari.')
      return
    }

    if (permission !== 'granted') {
      const newPermission = await requestPermission()
      if (newPermission !== 'granted') {
        alert('Notification permission is required to create reminders. Please enable notifications in your browser settings.')
        return
      }
    }

    // Ensure push subscription is set up
    if (!subscription) {
      try {
        await subscribe()
      } catch (error) {
        console.error('Error setting up push subscription:', error)
        alert('Failed to set up push notifications. Please try again.')
        return
      }
    }

    try {
      await scheduleNotification(
        formData.title,
        formData.ritualId || null,
        parseInt(formData.hour),
        parseInt(formData.minute),
        formData.days
      )
      
      setShowForm(false)
      setFormData({
        title: '',
        ritualId: '',
        hour: '9',
        minute: '0',
        days: [1, 2, 3, 4, 5]
      })
    } catch (error) {
      console.error('Error creating notification:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this reminder?')) {
      await deleteNotification(id)
    }
  }

  const handleToggleAllNotifications = async () => {
    if (!user || !hasNotifications) return

    setIsTogglingAll(true)
    try {
      const newActiveState = !allNotificationsActive
      
      // Update all notifications in the database
      for (const notification of notifications) {
        await db.updateNotification(notification.id, { is_active: newActiveState })
      }
      
      // Refresh the notifications from the database to get the updated state
      await refreshNotifications()
      
    } catch (error) {
      console.error('Error toggling notifications:', error)
    } finally {
      setIsTogglingAll(false)
    }
  }

  const handleDayToggle = (day: number) => {
    setFormData(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }))
  }

  const formatTime = (utcHour: number, utcMinute: number) => {
    // Convert UTC time to user's local time for display
    const { localHour, localMinute } = utcTimeToLocal(utcHour, utcMinute)
    const h = localHour % 12 || 12
    const m = localMinute.toString().padStart(2, '0')
    const ampm = localHour < 12 ? 'AM' : 'PM'
    return `${h}:${m} ${ampm}`
  }

  const formatDays = (days: number[]) => {
    const dayNames = daysOfWeek.filter(d => days.includes(d.value)).map(d => d.label)
    if (dayNames.length === 7) return 'Every day'
    if (dayNames.length === 5 && days.every(d => d <= 5)) return 'Weekdays'
    if (dayNames.length === 2 && days.includes(6) && days.includes(7)) return 'Weekends'
    return dayNames.join(', ')
  }


  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user || !editingNotification) return

    try {
      // Delete the old notification
      await deleteNotification(editingNotification.id)
      
      // Create a new one with updated data
      await scheduleNotification(
        formData.title,
        formData.ritualId || null,
        parseInt(formData.hour),
        parseInt(formData.minute),
        formData.days
      )
      
      setShowForm(false)
      setEditingNotification(null)
      setFormData({
        title: '',
        ritualId: '',
        hour: '9',
        minute: '0',
        days: [1, 2, 3, 4, 5]
      })
    } catch (error) {
      console.error('Error updating notification:', error)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingNotification(null)
    setFormData({
      title: '',
      ritualId: '',
      hour: '9',
      minute: '0',
      days: [1, 2, 3, 4, 5]
    })
  }

  const handleInlineEdit = (notification: any) => {
    setInlineEditingId(notification.id)
    setInlineEditData({
      title: notification.title,
      ritualId: notification.ritual_id || '',
      hour: notification.hour?.toString() || '9',
      minute: notification.minute?.toString() || '0',
      days: notification.days_of_week || [1, 2, 3, 4, 5]
    })
  }

  const handleInlineUpdate = async (notificationId: string) => {
    if (!user) return

    try {
      // Delete the old notification
      await deleteNotification(notificationId)
      
      // Create a new one with updated data
      await scheduleNotification(
        inlineEditData.title,
        inlineEditData.ritualId || null,
        parseInt(inlineEditData.hour),
        parseInt(inlineEditData.minute),
        inlineEditData.days
      )
      
      setInlineEditingId(null)
      setInlineEditData({
        title: '',
        ritualId: '',
        hour: '9',
        minute: '0',
        days: [1, 2, 3, 4, 5]
      })
    } catch (error) {
      console.error('Error updating notification:', error)
    }
  }

  const handleInlineCancel = () => {
    setInlineEditingId(null)
    setInlineEditData({
      title: '',
      ritualId: '',
      hour: '9',
      minute: '0',
      days: [1, 2, 3, 4, 5]
    })
  }

  const handleInlineDayToggle = (day: number) => {
    setInlineEditData(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }))
  }

  // No loading states - data loads instantly from cache

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          {/* Mobile-first responsive header */}
          <div className="mb-2">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold text-gray-900">Reminders</h1>
              
              {/* Master Switch - only show if there are notifications */}
              {hasNotifications && (
                <div className="flex items-center space-x-3">
                  <span className={`text-sm font-medium ${
                    allNotificationsActive ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {allNotificationsActive ? 'All ON' : 'All OFF'}
                  </span>
                  <button
                    onClick={handleToggleAllNotifications}
                    disabled={isTogglingAll}
                    className={`relative inline-flex h-4 w-16 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                      allNotificationsActive ? 'bg-primary-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        allNotificationsActive ? 'translate-x-10' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              )}
            </div>
            
            {/* Create New Button */}
            {!showForm && (
              <div className="mb-4">
                <Button onClick={() => setShowForm(true)} variant="primary" className="w-full sm:w-auto">
                  + Create New Reminder
                </Button>
              </div>
            )}
          </div>
          <p className="text-gray-600">Set up notifications to help you remember your transitions</p>
          
          {/* Push Notification Setup Banners */}
          {!isSupported && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="flex items-center">
                <div className="text-yellow-600 mr-3">⚠️</div>
                <div>
                  <p className="text-sm font-medium text-yellow-800">
                    Push notifications not supported
                  </p>
                  <p className="text-xs text-yellow-700">
                    Your browser doesn't support push notifications. Please use a modern browser like Chrome, Firefox, or Safari.
                  </p>
                </div>
              </div>
            </div>
          )}

          {isSupported && permission !== 'granted' && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="text-blue-600 mr-3">🔔</div>
                  <div>
                    <p className="text-sm font-medium text-blue-800">
                      Enable notifications to receive reminders
                    </p>
                    <p className="text-xs text-blue-700">
                      Click the button below to allow WorkCue to send you notifications
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={requestPermission}
                  variant="primary"
                  size="sm"
                >
                  Enable Notifications
                </Button>
              </div>
            </div>
          )}

          {isSupported && permission === 'granted' && !subscription && (
            <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="text-orange-600 mr-3">🔧</div>
                  <div>
                    <p className="text-sm font-medium text-orange-800">
                      Complete push notification setup
                    </p>
                    <p className="text-xs text-orange-700">
                      Notifications are enabled but not fully configured. Click below to complete the setup.
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={subscribe}
                  disabled={isSubscribing}
                  variant="primary"
                  size="sm"
                >
                  {isSubscribing ? 'Setting up...' : 'Complete Setup'}
                </Button>
              </div>
            </div>
          )}

          
          {/* Status Banner */}
          {hasNotifications && !allNotificationsActive && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="flex items-center">
                <div className="text-yellow-600 mr-2">⚠️</div>
                <div>
                  <p className="text-sm font-medium text-yellow-800">
                    All reminders are currently disabled
                  </p>
                  <p className="text-xs text-yellow-700">
                    Your reminders are saved but won't send notifications until you turn them back on
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>


        {/* Create/Edit Form */}
        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingNotification ? 'Edit Reminder' : 'Create New Reminder'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={editingNotification ? handleUpdate : handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g., Time for Enter Mode"
                  />
                </div>

                <div>
                  <label htmlFor="ritual" className="block text-sm font-medium text-gray-700 mb-2">
                    Attach Ritual (Optional)
                  </label>
                  <select
                    id="ritual"
                    value={formData.ritualId}
                    onChange={(e) => setFormData({ ...formData, ritualId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">No ritual attached</option>
                    {rituals.map((ritual) => (
                      <option key={ritual.id} value={ritual.id}>
                        {ritual.title} ({ritual.kind} - {Math.round(ritual.duration_seconds / 60)}min)
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    If you attach a ritual, clicking the notification will open it ready to start
                  </p>
                </div>

                <div>
                  <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-2">
                    Time
                  </label>
                  <TimeInput
                    value={`${formData.hour.padStart(2, '0')}:${formData.minute.padStart(2, '0')}`}
                    onChange={(timeValue) => {
                      const [hour, minute] = timeValue.split(':')
                      setFormData({ 
                        ...formData, 
                        hour: hour || '9', 
                        minute: minute || '0' 
                      })
                    }}
                    placeholder="Select time"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Select the time when you want to receive this reminder
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Days of Week
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {daysOfWeek.map((day) => (
                      <label key={day.value} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.days.includes(day.value)}
                          onChange={() => handleDayToggle(day.value)}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">{day.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-4">
                  <Button type="submit" variant="primary">
                    {editingNotification ? 'Update Reminder' : 'Create Reminder'}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleCancel}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Notifications List */}
        <div>
          {notifications.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <div className="text-4xl mb-4">🔔</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No reminders set up
                </h3>
                <p className="text-gray-600 mb-6">
                  Create reminders to help you build the habit of intentional transitions.
                </p>
                <Button onClick={() => setShowForm(true)} variant="primary">
                  Create Your First Reminder
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <Card key={notification.id} className={notification.is_active ? '' : 'opacity-60'}>
                  <CardContent className="py-4">
                    {inlineEditingId === notification.id ? (
                      // Inline Edit Form
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Title
                          </label>
                          <input
                            type="text"
                            value={inlineEditData.title}
                            onChange={(e) => setInlineEditData({ ...inlineEditData, title: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Attach Ritual (Optional)
                          </label>
                          <select
                            value={inlineEditData.ritualId}
                            onChange={(e) => setInlineEditData({ ...inlineEditData, ritualId: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          >
                            <option value="">No ritual attached</option>
                            {rituals.map((ritual) => (
                              <option key={ritual.id} value={ritual.id}>
                                {ritual.title} ({ritual.kind} - {Math.round(ritual.duration_seconds / 60)}min)
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Time
                          </label>
                          <TimeInput
                            value={`${inlineEditData.hour.padStart(2, '0')}:${inlineEditData.minute.padStart(2, '0')}`}
                            onChange={(timeValue) => {
                              const [hour, minute] = timeValue.split(':')
                              setInlineEditData({ 
                                ...inlineEditData, 
                                hour: hour || '9', 
                                minute: minute || '0' 
                              })
                            }}
                            placeholder="Select time"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Days of Week
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {daysOfWeek.map((day) => (
                              <label key={day.value} className="flex items-center space-x-2">
                                <input
                                  type="checkbox"
                                  checked={inlineEditData.days.includes(day.value)}
                                  onChange={() => handleInlineDayToggle(day.value)}
                                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                />
                                <span className="text-sm text-gray-700">{day.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleInlineUpdate(notification.id)}
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleInlineCancel}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      // Normal Display
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className={`text-lg font-semibold ${
                              notification.is_active ? 'text-gray-900' : 'text-gray-500'
                            }`}>
                              {notification.title}
                            </h3>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              notification.is_active 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              {notification.is_active ? 'Active' : 'Disabled'}
                            </span>
                          </div>
                          {notification.ritual_id && (
                            <p className={`mb-2 ${
                              notification.is_active ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                              🔗 Attached ritual: {rituals.find(r => r.id === notification.ritual_id)?.title || 'Unknown ritual'}
                            </p>
                          )}
                          <div className={`text-sm ${
                            notification.is_active ? 'text-gray-500' : 'text-gray-400'
                          }`}>
                            {formatTime(notification.hour || 0, notification.minute || 0)} • {formatDays(notification.days_of_week)}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleInlineEdit(notification)}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(notification.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
