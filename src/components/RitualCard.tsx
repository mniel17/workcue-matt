import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './Card'
import { Button } from './Button'
import { Timer } from './Timer'
import { pwa } from '@/lib/pwa'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { db } from '@/lib/supabase'
import type { Ritual } from '@/types'

interface RitualCardProps {
  ritual: Ritual
  onStart?: () => void
  onComplete?: () => void
  onSetAsDefault?: () => void
  isPreferred?: boolean
  autoStart?: boolean
  className?: string
}

export function RitualCard({ ritual, onStart, onComplete, onSetAsDefault, isPreferred, autoStart, className }: RitualCardProps) {
  const [isActive, setIsActive] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [isSettingDefault, setIsSettingDefault] = useState(false)
  const { user } = useInstantAuth()

  const handleStart = () => {
    setIsActive(true)
    setIsCompleted(false)
    
    // Trigger vibration if supported
    pwa.vibrate([80, 40, 80])
    
    onStart?.()
  }

  const handleComplete = () => {
    setIsActive(false)
    setIsCompleted(true)
    
    // Trigger completion vibration
    pwa.vibrate([100, 50, 100])
    
    onComplete?.()
  }

  const handleReset = () => {
    setIsActive(false)
    setIsCompleted(false)
  }

  const handleSetAsDefault = async () => {
    if (!user) return
    
    try {
      setIsSettingDefault(true)
      await db.setPreferredRitual(ritual.kind, ritual.id)
      onSetAsDefault?.()
    } catch (error) {
      console.error('Error setting preferred ritual:', error)
    } finally {
      setIsSettingDefault(false)
    }
  }

  // Auto-start the ritual if autoStart is true
  useEffect(() => {
    if (autoStart && !isActive && !isCompleted) {
      handleStart()
    }
  }, [autoStart])

  if (isCompleted) {
    return (
      <Card className={className}>
        <CardContent className="text-center py-8">
          <div className="text-6xl mb-4">✨</div>
          <h3 className="text-xl font-semibold text-green-600 mb-2">
            Nice work!
          </h3>
          <p className="text-gray-600 mb-6">
            You just protected your boundaries and took care of yourself.
          </p>
          <Button onClick={handleReset} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (isActive) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-center">{ritual.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center mb-6">
            <p className="text-gray-700 mb-4">{ritual.instructions}</p>
          </div>
          
          <Timer
            duration={ritual.duration_seconds}
            onComplete={handleComplete}
            autoStart
            className="mb-6"
          />
          
          <div className="text-center">
            <Button onClick={handleComplete} variant="primary" size="lg">
              Complete Now
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-center">{ritual.title}</CardTitle>
        <div className="text-center">
          {isPreferred && (
            <div className="text-xs text-green-600 font-medium">
              Your Preferred {ritual.kind === 'enter' ? 'Enter' : 'Exit'} Ritual
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-center mb-6">
          <p className="text-gray-700 mb-4">{ritual.instructions}</p>
          <p className="text-sm text-gray-500">
            Duration: {Math.floor(ritual.duration_seconds / 60)}:
            {(ritual.duration_seconds % 60).toString().padStart(2, '0')}
          </p>
        </div>
        
        <div className="space-y-3">
          <Button 
            onClick={handleStart} 
            variant="primary" 
            size="lg"
            className="w-full"
          >
            Start
          </Button>
          
          {/* Show "Set as Default" button for user's own rituals or default rituals */}
          {user && (ritual.owner_id === user.id || ritual.is_default) && !isPreferred && (
            <Button 
              onClick={handleSetAsDefault}
              variant="outline"
              size="sm"
              className="w-full"
              disabled={isSettingDefault}
            >
              {isSettingDefault ? 'Setting...' : `Set as Default ${ritual.kind === 'enter' ? 'Enter' : 'Exit'}`}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

