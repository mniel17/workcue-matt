// Service Worker for WorkCue PWA
// Handles push notifications and basic caching

// Basic caching for static assets
const CACHE_NAME = 'workcue-v1'
const urlsToCache = [
  '/',
  '/app/home',
  '/app/rituals',
  '/app/reminders',
  '/app/profile',
  '/pwa-192x192.png',
  '/pwa-512x512.png'
]

// Install event - cache essential resources
self.addEventListener('install', (event) => {
  console.log('Service Worker installing')
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  )
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating')
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName)
          }
        })
      )
    }).then(() => self.clients.claim())
  )
})

const NOTIFICATION_TAG = 'workcue-notification'

// Handle fetch events for caching
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request)
      })
  )
})

// Handle push notifications (for future server-sent notifications)
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json()
    event.waitUntil(showNotification(data.title, data.body, data.icon))
  }
})

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  
  const data = event.notification.data || {}
  
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      // If app is already open, focus it
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          if (data.ritualId) {
            return client.navigate(`/app/rituals?start=${data.ritualId}`)
          } else {
            return client.navigate('/app/home')
          }
        }
      }
      
      // If app is not open, open it
      if (clients.openWindow) {
        const url = data.ritualId 
          ? `/app/rituals?start=${data.ritualId}`
          : '/app/home'
        return clients.openWindow(url)
      }
    })
  )
})

// Handle messages from the main thread (for future features)
self.addEventListener('message', (event) => {
  console.log('Service worker received message:', event.data)
})

// Function to show notification
function showNotification(title, body, icon = '/pwa-192x192.png') {
  return self.registration.showNotification(title, {
    body,
    icon,
    badge: '/pwa-192x192.png',
    tag: NOTIFICATION_TAG,
    requireInteraction: true,
    actions: [
      {
        action: 'open',
        title: 'Open WorkCue'
      }
    ]
  })
}

// Note: Notification scheduling is now handled server-side via Supabase Edge Functions
