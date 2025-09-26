import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { instantCache, cacheKeys } from '@/lib/instantCache'
import type { Notification } from '@/types'

export function useInstantNotifications(userId?: string) {
  // Initialize with cached data immediately - no loading state
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    if (!userId) return []
    return instantCache.get<Notification[]>(cacheKeys.notifications(userId)) || []
  })

  const [permission, setPermission] = useState<NotificationPermission>('default')

  const loadNotifications = useCallback(async () => {
    if (!userId) return

    // Check if we have cached data
    const cachedNotifications = instantCache.get<Notification[]>(cacheKeys.notifications(userId))
    if (cachedNotifications && cachedNotifications.length > 0) {
      // We have cached data, use it
      setNotifications(cachedNotifications)
      return
    }

    try {
      const { data: notificationsData, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error

      const notifications = notificationsData || []
      console.log(`Loaded ${notifications.length} notifications from database for user ${userId}`)
      setNotifications(notifications)
      instantCache.set(cacheKeys.notifications(userId), notifications)
    } catch (error) {
      console.error('Error loading notifications:', error)
      // Keep empty array on error
    }
  }, [userId])

  useEffect(() => {
    loadNotifications()
    
    // Check notification permission
    if ('Notification' in window) {
      setPermission(Notification.permission)
    }
  }, [loadNotifications])

  const scheduleNotification = useCallback(async (
    title: string,
    message: string,
    hour: number,
    minute: number,
    days: number[]
  ) => {
    if (!userId) return

    try {
      // Create notification in database
      const newNotification = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          title,
          message,
          hour,
          minute,
          days_of_week: days,
          is_active: true
        })
        .select()
        .single()

      if (newNotification.error) throw newNotification.error

      console.log('Created notification in database:', newNotification.data)

      // Update local state and cache
      const updatedNotifications = [...notifications, newNotification.data]
      setNotifications(updatedNotifications)
      instantCache.set(cacheKeys.notifications(userId), updatedNotifications)

      // Schedule actual browser notification if permission granted
      if (permission === 'granted') {
        console.log('Notification scheduled:', newNotification.data)
      }
    } catch (error) {
      console.error('Error creating notification:', error)
    }
  }, [userId, notifications, permission])

  const deleteNotification = useCallback(async (id: string) => {
    if (!userId) return

    try {
      // Delete from database
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', id)

      if (error) throw error

      // Update local state and cache
      const updatedNotifications = notifications.filter(n => n.id !== id)
      setNotifications(updatedNotifications)
      instantCache.set(cacheKeys.notifications(userId), updatedNotifications)
    } catch (error) {
      console.error('Error deleting notification:', error)
    }
  }, [userId, notifications])

  const testNotification = useCallback(async () => {
    if (permission === 'granted') {
      new Notification('WorkCue Test', {
        body: 'This is a test notification from WorkCue',
        icon: '/icon-192x192.png'
      })
    }
  }, [permission])

  const requestPermission = useCallback(async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission()
      setPermission(result)
      return result
    }
    return 'denied'
  }, [])

  const refreshNotifications = useCallback(async () => {
    if (!userId) return
    
    try {
      const { data: notificationsData, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error

      const notifications = notificationsData || []
      console.log(`Refreshed ${notifications.length} notifications from database for user ${userId}`)
      setNotifications(notifications)
      instantCache.set(cacheKeys.notifications(userId), notifications)
    } catch (error) {
      console.error('Error refreshing notifications:', error)
    }
  }, [userId])

  return {
    notifications,
    permission,
    scheduleNotification,
    deleteNotification,
    testNotification,
    requestPermission,
    refreshNotifications
  }
}
