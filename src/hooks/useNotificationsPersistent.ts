import { useState, useEffect, useCallback } from 'react'
import { useCache } from '@/contexts/CacheContext'
import type { Notification } from '@/types'

export function useNotificationsPersistent(userId?: string) {
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    // Initialize with cached data immediately to prevent loading state
    if (!userId) return []
    const cacheKey = `notifications_${userId}`
    const stored = localStorage.getItem(cacheKey)
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch (error) {
        console.error('Error parsing stored notifications:', error)
      }
    }
    return []
  })
  const [loading, setLoading] = useState(() => {
    // Only show loading if we don't have cached data
    if (!userId) return false
    const cacheKey = `notifications_${userId}`
    const stored = localStorage.getItem(cacheKey)
    return !stored
  })
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const { getCache, setCache, isCached } = useCache()

  // Load notifications from cache first
  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    const cacheKey = `notifications_${userId}`
    
    // Check cache first
    if (isCached(cacheKey)) {
      const cachedNotifications = getCache(cacheKey)
      setNotifications(cachedNotifications)
      setLoading(false)
    } else {
      // Load from localStorage as fallback
      const stored = localStorage.getItem(cacheKey)
      if (stored) {
        try {
          const parsedNotifications = JSON.parse(stored)
          setNotifications(parsedNotifications)
          setCache(cacheKey, parsedNotifications)
        } catch (error) {
          console.error('Error parsing stored notifications:', error)
        }
      }
      setLoading(false)
    }

    // Check notification permission
    if ('Notification' in window) {
      setPermission(Notification.permission)
    }
  }, [userId, getCache, setCache, isCached])

  const scheduleNotification = useCallback(async (
    title: string,
    message: string,
    hour: number,
    minute: number,
    days: number[]
  ) => {
    if (!userId) return

    const newNotification: Notification = {
      id: Date.now().toString(),
      user_id: userId,
      title,
      message,
      hour,
      minute,
      days_of_week: days,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    const updatedNotifications = [...notifications, newNotification]
    setNotifications(updatedNotifications)

    // Update cache and localStorage
    const cacheKey = `notifications_${userId}`
    setCache(cacheKey, updatedNotifications)
    localStorage.setItem(cacheKey, JSON.stringify(updatedNotifications))

    // Schedule actual browser notification if permission granted
    if (permission === 'granted') {
      // This would integrate with a service worker for actual scheduling
      console.log('Notification scheduled:', newNotification)
    }
  }, [userId, notifications, permission, setCache])

  const deleteNotification = useCallback(async (id: string) => {
    if (!userId) return

    const updatedNotifications = notifications.filter(n => n.id !== id)
    setNotifications(updatedNotifications)

    // Update cache and localStorage
    const cacheKey = `notifications_${userId}`
    setCache(cacheKey, updatedNotifications)
    localStorage.setItem(cacheKey, JSON.stringify(updatedNotifications))
  }, [userId, notifications, setCache])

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

  return {
    notifications,
    loading,
    permission,
    scheduleNotification,
    deleteNotification,
    testNotification,
    requestPermission
  }
}
