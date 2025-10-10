import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { instantCache, cacheKeys } from '@/lib/instantCache'
import { localTimeToUTC, getUserTimezone } from '@/lib/timezone'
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
    ritualId: string | null,
    hour: number,
    minute: number,
    days: number[]
  ) => {
    if (!userId) return

    try {
      // Convert user's local time to UTC for storage
      const { utcHour, utcMinute } = localTimeToUTC(hour, minute)
      const userTimezone = getUserTimezone()
      
      console.log(`Converting ${hour}:${minute} (${userTimezone}) to UTC: ${utcHour}:${utcMinute}`)
      
      // Create notification in database with UTC time and user timezone
      const newNotification = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          title,
          ritual_id: ritualId,
          hour: utcHour,
          minute: utcMinute,
          days_of_week: days,
          user_timezone: userTimezone,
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
        // Schedule the notification for the specified time
        await scheduleBrowserNotification(newNotification.data)
        console.log('Browser notification scheduled:', newNotification.data)
      }
    } catch (error) {
      console.error('Error creating notification:', error)
    }
  }, [userId, notifications, permission])

  const scheduleBrowserNotification = useCallback(async (notification: any) => {
    if (permission !== 'granted') return

    try {
      // Notifications are now handled server-side via Supabase Edge Functions
      // The service worker is only used for receiving push notifications
      console.log('Notification will be sent server-side:', notification)
    } catch (error) {
      console.error('Error with notification setup:', error)
    }
  }, [permission])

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
        icon: '/pwa-192x192.png'
      })
    }
  }, [permission])

  const testScheduledNotification = useCallback(async () => {
    if (permission !== 'granted') return
    
    // Schedule a test notification for 10 seconds from now
    const testNotification = {
      id: 'test-' + Date.now(),
      title: 'WorkCue Test Scheduled',
      hour: new Date().getHours(),
      minute: new Date().getMinutes() + 1, // 1 minute from now
      days_of_week: [new Date().getDay() || 7],
      ritual_id: null
    }
    
    await scheduleBrowserNotification(testNotification)
    console.log('Test notification scheduled for 1 minute from now')
  }, [permission, scheduleBrowserNotification])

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
    testScheduledNotification,
    requestPermission,
    refreshNotifications
  }
}
