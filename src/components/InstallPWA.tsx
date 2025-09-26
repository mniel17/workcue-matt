import { useState, useEffect } from 'react'
import { Button } from './Button'
import { pwa } from '@/lib/pwa'

export function InstallPWA() {
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true)
      return
    }

    // Check if deferred prompt is available
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      ;(window as any).deferredPrompt = e
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // Listen for app installed event
    const handleAppInstalled = () => {
      setIsInstalled(true)
      ;(window as any).deferredPrompt = null
    }

    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])


  const handleInstall = async () => {
    console.log('Install button clicked')
    console.log('Deferred prompt available:', !!(window as any).deferredPrompt)
    
    const installed = await pwa.showInstallPrompt()
    console.log('Install result:', installed)
    
    if (installed) {
      setIsInstalled(true)
    }
  }

  if (isInstalled) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-green-900">
              WorkCue is installed
            </h3>
            <p className="text-xs text-green-700">
              You can access WorkCue from your home screen
            </p>
          </div>
        </div>
      </div>
    )
  }

  const hasInstallPrompt = (window as any).deferredPrompt

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-900">
              Install WorkCue
            </h3>
            <p className="text-xs text-gray-600">
              {hasInstallPrompt 
                ? "Get quick access and offline use"
                : "Add to home screen for quick access"
              }
            </p>
          </div>
        </div>
        <Button onClick={handleInstall} size="sm" variant="outline">
          Install
        </Button>
      </div>
    </div>
  )
}

