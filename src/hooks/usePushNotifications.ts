import { useState, useEffect, useCallback } from 'react'
import { useInstantAuth } from './useInstantAuth'
import { db } from '@/lib/supabase'

interface PushSubscription {
  endpoint: string
  keys: {
    p256dh: string
    auth: string
  }
}

export function usePushNotifications() {
  const { user } = useInstantAuth()
  const [isSupported, setIsSupported] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [subscription, setSubscription] = useState<PushSubscription | null>(null)
  const [isSubscribing, setIsSubscribing] = useState(false)

  // Check if push notifications are supported
  useEffect(() => {
    const checkSupport = () => {
      const supported = 'serviceWorker' in navigator && 
                       'PushManager' in window && 
                       'Notification' in window
      setIsSupported(supported)
      
      if (supported) {
        setPermission(Notification.permission)
      }
    }

    checkSupport()
  }, [])

  // Request notification permission
  const requestPermission = useCallback(async (): Promise<NotificationPermission> => {
    if (!isSupported) {
      throw new Error('Push notifications are not supported in this browser')
    }

    try {
      const permission = await Notification.requestPermission()
      setPermission(permission)
      return permission
    } catch (error) {
      console.error('Error requesting notification permission:', error)
      throw error
    }
  }, [isSupported])

  // Subscribe to push notifications
  const subscribe = useCallback(async (): Promise<PushSubscription | null> => {
    if (!user || !isSupported || permission !== 'granted') {
      return null
    }

    setIsSubscribing(true)

    try {
      // Register service worker if not already registered
      const registration = await navigator.serviceWorker.register('/sw.js')
      await navigator.serviceWorker.ready

      // Get existing subscription
      let pushSubscription = await registration.pushManager.getSubscription()

      // If no subscription exists, create one
      if (!pushSubscription) {
        const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY
        if (!vapidPublicKey) {
          throw new Error('VAPID public key not configured')
        }

        pushSubscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey) as any
        })
      }

      // Store subscription in database
      await db.updateProfile(user.id, {
        push_subscription: {
          endpoint: pushSubscription.endpoint,
          keys: {
            p256dh: arrayBufferToBase64(pushSubscription.getKey('p256dh')!),
            auth: arrayBufferToBase64(pushSubscription.getKey('auth')!)
          }
        }
      })

      setSubscription({
        endpoint: pushSubscription.endpoint,
        keys: {
          p256dh: arrayBufferToBase64(pushSubscription.getKey('p256dh')!),
          auth: arrayBufferToBase64(pushSubscription.getKey('auth')!)
        }
      })

      console.log('Push subscription successful')
      return {
        endpoint: pushSubscription.endpoint,
        keys: {
          p256dh: arrayBufferToBase64(pushSubscription.getKey('p256dh')!),
          auth: arrayBufferToBase64(pushSubscription.getKey('auth')!)
        }
      }

    } catch (error) {
      console.error('Error subscribing to push notifications:', error)
      throw error
    } finally {
      setIsSubscribing(false)
    }
  }, [user, isSupported, permission])

  // Unsubscribe from push notifications
  const unsubscribe = useCallback(async (): Promise<void> => {
    if (!user || !subscription) return

    try {
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration) {
        const pushSubscription = await registration.pushManager.getSubscription()
        if (pushSubscription) {
          await pushSubscription.unsubscribe()
        }
      }

      // Remove subscription from database
      await db.updateProfile(user.id, {
        push_subscription: null
      })

      setSubscription(null)
      console.log('Push subscription removed')

    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error)
      throw error
    }
  }, [user, subscription])

  // Test notification
  const testNotification = useCallback(async (): Promise<void> => {
    if (permission !== 'granted') {
      throw new Error('Notification permission not granted')
    }

    const registration = await navigator.serviceWorker.ready
    await registration.showNotification('WorkCue Test', {
      body: 'This is a test notification from WorkCue',
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: 'workcue-test',
      requireInteraction: true
    })
  }, [permission])

  // Load existing subscription on mount
  useEffect(() => {
    const loadSubscription = async () => {
      if (!user || !isSupported) return

      try {
        const profile = await db.getProfile(user.id)
        if (profile?.push_subscription) {
          setSubscription(profile.push_subscription)
        }
      } catch (error) {
        console.error('Error loading push subscription:', error)
      }
    }

    loadSubscription()
  }, [user, isSupported])

  return {
    isSupported,
    permission,
    subscription,
    isSubscribing,
    requestPermission,
    subscribe,
    unsubscribe,
    testNotification
  }
}

// Utility functions
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - base64String.length % 4) % 4)
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = atob(base64)
  const bytes = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    bytes[i] = rawData.charCodeAt(i)
  }
  return bytes
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}
