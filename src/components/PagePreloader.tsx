import { useEffect } from 'react'

interface PagePreloaderProps {
  children: React.ReactNode
}

export function PagePreloader({ children }: PagePreloaderProps) {

  useEffect(() => {
    // Preload common routes
    const preloadRoutes = [
      '/app/home',
      '/app/rituals',
      '/app/notify',
      '/app/about'
    ]

    // Preload route components
    preloadRoutes.forEach(route => {
      // This will trigger the route component to be loaded
      // React Router will handle the actual preloading
      const link = document.createElement('link')
      link.rel = 'prefetch'
      link.href = route
      document.head.appendChild(link)
    })

    return () => {
      // Cleanup prefetch links
      preloadRoutes.forEach(route => {
        const existingLink = document.querySelector(`link[href="${route}"]`)
        if (existingLink) {
          document.head.removeChild(existingLink)
        }
      })
    }
  }, [])

  return <>{children}</>
}
