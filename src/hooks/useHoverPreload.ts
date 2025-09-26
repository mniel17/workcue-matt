import { useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

interface PreloadableRoute {
  path: string
  preloadFn?: (userId?: string) => Promise<void>
  userId?: string
}

export function useHoverPreload() {
  const navigate = useNavigate()
  const preloadedRoutes = useRef<Set<string>>(new Set())
  const preloadTimeouts = useRef<Map<string, NodeJS.Timeout>>(new Map())

  const preloadRoute = useCallback(async (route: PreloadableRoute) => {
    if (preloadedRoutes.current.has(route.path)) {
      return // Already preloaded
    }

    try {
      // Preload the route component
      if (route.preloadFn) {
        await route.preloadFn(route.userId)
      }
      
      // Mark as preloaded
      preloadedRoutes.current.add(route.path)
      console.log(`Preloaded route: ${route.path}`)
    } catch (error) {
      console.error(`Failed to preload route ${route.path}:`, error)
    }
  }, [])

  const handleMouseEnter = useCallback((route: PreloadableRoute, delay = 100) => {
    // Clear any existing timeout
    const existingTimeout = preloadTimeouts.current.get(route.path)
    if (existingTimeout) {
      clearTimeout(existingTimeout)
    }

    // Set new timeout for preloading
    const timeout = setTimeout(() => {
      preloadRoute(route)
      preloadTimeouts.current.delete(route.path)
    }, delay)

    preloadTimeouts.current.set(route.path, timeout)
  }, [preloadRoute])

  const handleMouseLeave = useCallback((route: PreloadableRoute) => {
    // Clear timeout if user leaves before delay
    const timeout = preloadTimeouts.current.get(route.path)
    if (timeout) {
      clearTimeout(timeout)
      preloadTimeouts.current.delete(route.path)
    }
  }, [])

  const handleClick = useCallback((route: PreloadableRoute) => {
    // Clear any pending preload
    const timeout = preloadTimeouts.current.get(route.path)
    if (timeout) {
      clearTimeout(timeout)
      preloadTimeouts.current.delete(route.path)
    }

    // Navigate immediately
    navigate(route.path)
  }, [navigate])

  return {
    handleMouseEnter,
    handleMouseLeave,
    handleClick,
    preloadRoute
  }
}
