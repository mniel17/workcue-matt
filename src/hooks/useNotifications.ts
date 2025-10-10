import { useState, useEffect } from 'react'
import { db } from '@/lib/supabase'
import { pwa } from '@/lib/pwa'
import type { Notification } from '@/types'

export function useNotifications(userId?: string) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [permission, setPermission] = useState<NotificationPermission>('default')

  useEffect(() => {
    if (userId) {
      loadNotifications()
    }
    checkPermission()
  }, [userId])

  const checkPermission = async () => {
    const perm = await pwa.requestNotificationPermission()
    setPermission(perm)
  }

  const loadNotifications = async () => {
    if (!userId) return

    try {
      setLoading(true)
      setError(null)
      const data = await db.getNotifications(userId)
      setNotifications(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  const createNotification = async (notification: Omit<Notification, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newNotification = await db.createNotification(notification)
      setNotifications(prev => [newNotification, ...prev])
      return { data: newNotification, error: null }
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to create notification'
      return { data: null, error }
    }
  }

  const updateNotification = async (id: string, updates: Partial<Notification>) => {
    try {
      const updatedNotification = await db.updateNotification(id, updates)
      setNotifications(prev => prev.map(n => n.id === id ? updatedNotification : n))
      return { data: updatedNotification, error: null }
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to update notification'
      return { data: null, error }
    }
  }

  const deleteNotification = async (id: string) => {
    try {
      await db.deleteNotification(id)
      setNotifications(prev => prev.filter(n => n.id !== id))
      return { error: null }
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to delete notification'
      return { error }
    }
  }

  const scheduleNotification = async (title: string, message: string, hour: number, minute: number, daysOfWeek: number[]) => {
    if (!userId) return { error: new Error('No user ID') }

    // Create notification record in database
    const { data, error } = await createNotification({
      user_id: userId,
      title,
      hour,
      minute,
      days_of_week: daysOfWeek,
      is_active: true
    })

    if (error) return { error }

    // Schedule local notification if permission granted
    if (permission === 'granted') {
      try {
        await scheduleLocalNotification(title, message, hour, minute, daysOfWeek)
      } catch (err) {
        console.warn('Failed to schedule local notification:', err)
      }
    }

    return { data, error: null }
  }

  const scheduleLocalNotification = async (_title: string, _message: string, _hour: number, _minute: number, _daysOfWeek: number[]) => {
    if (permission !== 'granted') return

    try {
      // Notifications are now handled server-side via Supabase Edge Functions
      // The service worker is only used for receiving push notifications
      console.log('Notification will be sent server-side')
    } catch (error) {
      console.error('Error with notification setup:', error)
    }
  }

  const testNotification = async () => {
    if (permission === 'granted') {
      await pwa.showNotification('WorkCue Test', {
        body: 'This is a test notification from WorkCue',
        tag: 'workcue-test'
      })
    }
  }

  return {
    notifications,
    loading,
    error,
    permission,
    createNotification,
    updateNotification,
    deleteNotification,
    scheduleNotification,
    testNotification,
    requestPermission: checkPermission,
    refetch: loadNotifications
  }
}
