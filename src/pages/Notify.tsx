import { useState } from 'react'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { useInstantNotifications } from '@/hooks/useInstantNotifications'
import { Button } from '@/components/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { db } from '@/lib/supabase'

export function Notify() {
  const { user } = useInstantAuth()
  const { 
    notifications, 
    scheduleNotification, 
    deleteNotification,
    refreshNotifications
  } = useInstantNotifications(user?.id)
  
  const [showForm, setShowForm] = useState(false)
  const [isTogglingAll, setIsTogglingAll] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    message: '',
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

    try {
      await scheduleNotification(
        formData.title,
        formData.message,
        parseInt(formData.hour),
        parseInt(formData.minute),
        formData.days
      )
      
      setShowForm(false)
      setFormData({
        title: '',
        message: '',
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

  const formatTime = (hour: number, minute: number) => {
    const h = hour % 12 || 12
    const m = minute.toString().padStart(2, '0')
    const ampm = hour < 12 ? 'AM' : 'PM'
    return `${h}:${m} ${ampm}`
  }

  const formatDays = (days: number[]) => {
    const dayNames = daysOfWeek.filter(d => days.includes(d.value)).map(d => d.label)
    if (dayNames.length === 7) return 'Every day'
    if (dayNames.length === 5 && days.every(d => d <= 5)) return 'Weekdays'
    if (dayNames.length === 2 && days.includes(6) && days.includes(7)) return 'Weekends'
    return dayNames.join(', ')
  }

  // No loading states - data loads instantly from cache

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold text-gray-900">Reminders</h1>
            <div className="flex items-center space-x-4">
              {/* Master Switch */}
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
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                      allNotificationsActive ? 'bg-primary-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        allNotificationsActive ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              )}
              {/* Create New Button */}
              {!showForm && (
                <Button onClick={() => setShowForm(true)} variant="primary">
                  + Create New Reminder
                </Button>
              )}
            </div>
          </div>
          <p className="text-gray-600">Set up notifications to help you remember your transitions</p>
          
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


        {/* Create Form */}
        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Create New Reminder</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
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
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    required
                    rows={3}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g., Take a moment to prepare for your shift"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="hour" className="block text-sm font-medium text-gray-700 mb-2">
                      Hour
                    </label>
                    <select
                      id="hour"
                      value={formData.hour}
                      onChange={(e) => setFormData({ ...formData, hour: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      {Array.from({ length: 24 }, (_, i) => (
                        <option key={i} value={i}>
                          {i % 12 || 12} {i < 12 ? 'AM' : 'PM'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="minute" className="block text-sm font-medium text-gray-700 mb-2">
                      Minute
                    </label>
                    <select
                      id="minute"
                      value={formData.minute}
                      onChange={(e) => setFormData({ ...formData, minute: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      {Array.from({ length: 60 }, (_, i) => (
                        <option key={i} value={i}>
                          {i.toString().padStart(2, '0')}
                        </option>
                      ))}
                    </select>
                  </div>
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
                    Create Reminder
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowForm(false)}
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
                        <p className={`mb-2 ${
                          notification.is_active ? 'text-gray-600' : 'text-gray-400'
                        }`}>
                          {notification.message}
                        </p>
                        <div className={`text-sm ${
                          notification.is_active ? 'text-gray-500' : 'text-gray-400'
                        }`}>
                          {formatTime(notification.hour || 0, notification.minute || 0)} • {formatDays(notification.days_of_week)}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(notification.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Delete
                      </Button>
                    </div>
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
