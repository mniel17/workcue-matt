// PWA utilities for notifications, vibration, and offline support

export const pwa = {
  // Vibration API
  vibrate(pattern: number | number[] = [80, 40, 80]) {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern)
    }
  },

  // Notifications API
  async requestNotificationPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications')
      return 'denied'
    }

    if (Notification.permission === 'granted') {
      return 'granted'
    }

    if (Notification.permission === 'denied') {
      return 'denied'
    }

    const permission = await Notification.requestPermission()
    return permission
  },

  async showNotification(title: string, options?: NotificationOptions) {
    if (Notification.permission !== 'granted') {
      console.warn('Notification permission not granted')
      return
    }

    // Show notification
    const notification = new Notification(title, {
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: 'workcue-reminder',
      ...options
    })

    // Auto-close after 5 seconds
    setTimeout(() => {
      notification.close()
    }, 5000)

    return notification
  },

  // Install prompt
  async showInstallPrompt(): Promise<boolean> {
    console.log('showInstallPrompt called')
    
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      console.log('Already in standalone mode')
      return false
    }

    // Check if deferred prompt is available
    const deferredPrompt = (window as any).deferredPrompt
    console.log('Deferred prompt available:', !!deferredPrompt)
    
    if (!deferredPrompt) {
      console.log('No deferred prompt available')
      return false
    }

    try {
      console.log('Calling deferredPrompt.prompt()')
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      console.log('User choice outcome:', outcome)
      
      if (outcome === 'accepted') {
        console.log('PWA installed')
        return true
      } else {
        console.log('PWA installation declined')
        return false
      }
    } catch (error) {
      console.error('Error showing install prompt:', error)
      return false
    }
  },

  // Offline storage utilities
  async storeOfflineData(key: string, data: any) {
    try {
      localStorage.setItem(`workcue_offline_${key}`, JSON.stringify(data))
    } catch (error) {
      console.error('Error storing offline data:', error)
    }
  },

  async getOfflineData(key: string) {
    try {
      const data = localStorage.getItem(`workcue_offline_${key}`)
      return data ? JSON.parse(data) : null
    } catch (error) {
      console.error('Error getting offline data:', error)
      return null
    }
  },

  async clearOfflineData(key: string) {
    try {
      localStorage.removeItem(`workcue_offline_${key}`)
    } catch (error) {
      console.error('Error clearing offline data:', error)
    }
  },

  // Check if online
  isOnline(): boolean {
    return navigator.onLine
  },

  // Network status listener
  onNetworkChange(callback: (isOnline: boolean) => void) {
    const handleOnline = () => callback(true)
    const handleOffline = () => callback(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }
}

// Initialize PWA features
export function initializePWA() {
  console.log('Initializing PWA features...')
  
  // Register service worker for background notifications
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('Service Worker registered successfully:', registration)
      })
      .catch((error) => {
        console.error('Service Worker registration failed:', error)
      })
  }
  
  // Listen for beforeinstallprompt event
  window.addEventListener('beforeinstallprompt', (e) => {
    console.log('beforeinstallprompt event received')
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault()
    // Stash the event so it can be triggered later
    ;(window as any).deferredPrompt = e
    console.log('Deferred prompt stored')
  })

  // Listen for app installed event
  window.addEventListener('appinstalled', () => {
    console.log('PWA was installed')
    // Clear the deferredPrompt
    ;(window as any).deferredPrompt = null
  })
}

