// Simple instant cache that loads data immediately without loading states
class InstantCache {
  private cache = new Map<string, any>()
  private loading = new Set<string>()

  constructor() {
    // Load cached data from localStorage on initialization
    this.loadFromStorage()
  }

  // Get data instantly - returns cached data or null
  get<T>(key: string): T | null {
    return this.cache.get(key) || null
  }

  // Set data in cache
  set<T>(key: string, data: T): void {
    this.cache.set(key, data)
    // Persist important data to localStorage
    if (key.startsWith('profile_') || key.startsWith('notifications_')) {
      try {
        localStorage.setItem(key, JSON.stringify(data))
      } catch (error) {
        console.warn('Failed to persist cache to localStorage:', error)
      }
    }
  }

  // Check if data is cached
  has(key: string): boolean {
    return this.cache.has(key)
  }

  // Check if data is currently loading
  isLoading(key: string): boolean {
    return this.loading.has(key)
  }

  // Mark as loading
  setLoading(key: string): void {
    this.loading.add(key)
  }

  // Mark as loaded
  setLoaded(key: string): void {
    this.loading.delete(key)
  }

  // Load cached data from localStorage
  private loadFromStorage(): void {
    try {
      // Load profile data from localStorage
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith('profile_')) {
          try {
            const data = JSON.parse(localStorage.getItem(key) || '')
            this.cache.set(key, data)
          } catch (error) {
            console.warn(`Failed to parse cached data for ${key}:`, error)
            localStorage.removeItem(key)
          }
        }
      }
    } catch (error) {
      console.warn('Failed to load cache from localStorage:', error)
    }
  }

  // Clear cache
  clear(): void {
    this.cache.clear()
    this.loading.clear()
    // Also clear localStorage cache
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i)
        if (key && key.startsWith('profile_')) {
          localStorage.removeItem(key)
        }
      }
    } catch (error) {
      console.warn('Failed to clear localStorage cache:', error)
    }
  }

  // Remove specific key
  delete(key: string): void {
    this.cache.delete(key)
    this.loading.delete(key)
    // Also remove from localStorage
    if (key.startsWith('profile_')) {
      try {
        localStorage.removeItem(key)
      } catch (error) {
        console.warn('Failed to remove key from localStorage:', error)
      }
    }
  }
}

export const instantCache = new InstantCache()

// Helper functions for common cache operations
export const cacheKeys = {
  rituals: 'rituals',
  notifications: (userId: string) => `notifications_${userId}`,
  profile: (userId: string) => `profile_${userId}`,
  adminData: (userId: string) => `admin_data_${userId}`,
  organizations: 'organizations',
  organizationMembers: (orgId: string) => `org_members_${orgId}`,
  organizationAnalytics: (orgId: string) => `org_analytics_${orgId}`,
  memberAnalytics: (orgId: string, memberId: string) => `member_analytics_${orgId}_${memberId}`
}

// Preload data and cache it immediately
export async function preloadData(key: string, loader: () => Promise<any>): Promise<void> {
  if (instantCache.has(key) || instantCache.isLoading(key)) {
    return // Already cached or loading
  }

  instantCache.setLoading(key)
  
  try {
    const data = await loader()
    instantCache.set(key, data)
    console.log(`Preloaded and cached: ${key}`)
  } catch (error) {
    console.error(`Failed to preload ${key}:`, error)
  } finally {
    instantCache.setLoaded(key)
  }
}
