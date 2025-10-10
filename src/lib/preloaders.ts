import { getDataPreloader } from './dataPreloaders'

// Preload functions for each route
export const preloaders = {
  '/app/home': async (userId?: string) => {
    const preloader = getDataPreloader('/app/home')
    if (preloader) {
      await preloader(userId)
    }
  },

  '/app/rituals': async (userId?: string) => {
    const preloader = getDataPreloader('/app/rituals')
    if (preloader) {
      await preloader(userId)
    }
  },

  '/app/notify': async (userId?: string) => {
    const preloader = getDataPreloader('/app/notify')
    if (preloader) {
      await preloader(userId)
    }
  },

  '/app/about': async () => {
    const preloader = getDataPreloader('/app/about')
    if (preloader) {
      await preloader()
    }
  },

  '/app/admin': async (userId?: string) => {
    const preloader = getDataPreloader('/app/admin')
    if (preloader) {
      await preloader(userId)
    }
  },
  '/app/organization': async (userId?: string) => {
    const preloader = getDataPreloader('/app/organization')
    if (preloader) {
      await preloader(userId)
    }
  }
}

// Helper function to get preloader for a route
export function getPreloader(path: string) {
  return preloaders[path as keyof typeof preloaders]
}
