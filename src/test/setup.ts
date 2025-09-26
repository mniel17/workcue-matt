import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock Supabase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn()
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis()
    })),
    rpc: vi.fn()
  },
  db: {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
    getRituals: vi.fn(),
    createRitual: vi.fn(),
    updateRitual: vi.fn(),
    deleteRitual: vi.fn(),
    createTransition: vi.fn(),
    getTransitions: vi.fn(),
    getNotifications: vi.fn(),
    createNotification: vi.fn(),
    updateNotification: vi.fn(),
    deleteNotification: vi.fn(),
    getActiveUsers: vi.fn(),
    getTransitionsPerDay: vi.fn(),
    getAvgTransitionsPerUser: vi.fn(),
    getRetentionData: vi.fn()
  }
}))

// Mock PWA utilities
vi.mock('@/lib/pwa', () => ({
  pwa: {
    vibrate: vi.fn(),
    requestNotificationPermission: vi.fn(),
    showNotification: vi.fn(),
    showInstallPrompt: vi.fn(),
    storeOfflineData: vi.fn(),
    getOfflineData: vi.fn(),
    clearOfflineData: vi.fn(),
    isOnline: vi.fn(() => true),
    onNetworkChange: vi.fn()
  },
  initializePWA: vi.fn()
}))

// Mock environment variables
Object.defineProperty(import.meta, 'env', {
  value: {
    VITE_SUPABASE_URL: 'https://test.supabase.co',
    VITE_SUPABASE_ANON_KEY: 'test-anon-key'
  }
})

// Mock crypto.randomUUID
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: vi.fn(() => 'test-uuid')
  }
})

// Mock navigator.vibrate
Object.defineProperty(navigator, 'vibrate', {
  value: vi.fn()
})

// Mock Notification API
Object.defineProperty(window, 'Notification', {
  value: {
    permission: 'granted',
    requestPermission: vi.fn(() => Promise.resolve('granted'))
  }
})

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  value: vi.fn(() => ({
    matches: false,
    addListener: vi.fn(),
    removeListener: vi.fn()
  }))
})
