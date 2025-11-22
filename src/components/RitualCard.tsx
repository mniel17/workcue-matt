import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './Card'
import { Button } from './Button'
import { Timer } from './Timer'
import { BreathingTimer } from './BreathingTimer'
import { pwa } from '@/lib/pwa'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { db } from '@/lib/supabase'
import { isBreathingExercise } from '@/lib/breathingPatterns'
import { cn } from '@/lib/utils'
import type { Ritual } from '@/types'

interface RitualCardProps {
  ritual: Ritual
  onStart?: () => void
  onComplete?: () => void
  onSetAsDefault?: () => void
  onUpdate?: (id: string, data: Partial<Ritual>) => Promise<void>
  onDelete?: (id: string) => void
  isPreferred?: boolean
  autoStart?: boolean
  className?: string
  isEditable?: boolean
  context?: 'home' | 'rituals' // New prop to differentiate context
}

export function RitualCard({ ritual, onStart, onComplete, onSetAsDefault, onUpdate, onDelete, isPreferred, autoStart, className, isEditable = false, context = 'rituals' }: RitualCardProps) {
  const [isActive, setIsActive] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [isSettingDefault, setIsSettingDefault] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [autoReturnCountdown, setAutoReturnCountdown] = useState(0)
  const [editData, setEditData] = useState({
    title: ritual.title,
    instructions: ritual.instructions,
    duration_seconds: ritual.duration_seconds?.toString() || '60'
  })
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

  const handleEdit = () => {
    setIsEditing(true)
    setEditData({
      title: ritual.title,
      instructions: ritual.instructions,
      duration_seconds: ritual.duration_seconds?.toString() || '60'
    })
  }

  const handleSave = async () => {
    if (!onUpdate) return
    
    try {
      setIsSaving(true)
      await onUpdate(ritual.id, {
        title: editData.title,
        instructions: editData.instructions,
        duration_seconds: parseInt(editData.duration_seconds) || 60
      })
      setIsEditing(false)
    } catch (error) {
      console.error('Error updating ritual:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    setEditData({
      title: ritual.title,
      instructions: ritual.instructions,
      duration_seconds: ritual.duration_seconds?.toString() || '60'
    })
  }

  const handleDelete = () => {
    if (onDelete) {
      onDelete(ritual.id)
    }
  }

  // Update edit data when ritual prop changes
  useEffect(() => {
    setEditData({
      title: ritual.title,
      instructions: ritual.instructions,
      duration_seconds: ritual.duration_seconds?.toString() || '60'
    })
  }, [ritual])

  // Auto-start the ritual if autoStart is true
  useEffect(() => {
    if (autoStart && !isActive && !isCompleted) {
      handleStart()
    }
  }, [autoStart])

  // Auto-return logic for both home and rituals context
  useEffect(() => {
    if (isCompleted && autoReturnCountdown === 0) {
      setAutoReturnCountdown(5)
    }
  }, [isCompleted])

  useEffect(() => {
    if (autoReturnCountdown > 0) {
      const timer = setTimeout(() => {
        if (autoReturnCountdown === 1) {
          // Trigger return to home
          handleReset()
          // Call onComplete to trigger any parent logic
          onComplete?.()
        } else {
          setAutoReturnCountdown(autoReturnCountdown - 1)
        }
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [autoReturnCountdown])

  if (isEditing) {
    return (
      <Card className={cn('border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30', className)}>
        <CardHeader>
          <CardTitle className="text-center text-gray-900 dark:text-white">Edit Ritual</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
                Title
              </label>
              <input
                type="text"
                value={editData.title}
                onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-dark-section border border-gray-300 dark:border-cyan-300/20 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-cyan-400 placeholder:text-gray-400 dark:placeholder:text-slate-400"
                placeholder="Ritual title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
                Instructions
              </label>
              <textarea
                value={editData.instructions}
                onChange={(e) => setEditData({ ...editData, instructions: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 bg-white dark:bg-dark-section border border-gray-300 dark:border-cyan-300/20 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-cyan-400 placeholder:text-gray-400 dark:placeholder:text-slate-400"
                placeholder="Describe the steps for this ritual..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
                Duration (seconds)
              </label>
              <input
                type="number"
                min="1"
                value={editData.duration_seconds}
                onChange={(e) => {
                  const value = e.target.value
                  const cappedValue = value === '' ? '' : Math.min(parseInt(value) || 1, 300).toString()
                  setEditData({ ...editData, duration_seconds: cappedValue })
                }}
                className="w-full px-3 py-2 bg-white dark:bg-dark-section border border-gray-300 dark:border-cyan-300/20 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-cyan-400 placeholder:text-gray-400 dark:placeholder:text-slate-400"
                placeholder="60"
              />
            </div>

            <div className="flex space-x-2">
              <Button 
                onClick={handleSave} 
                variant="primary" 
                size="sm"
                disabled={isSaving}
                className="flex-1"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
              <Button 
                onClick={handleCancel} 
                variant="outline" 
                size="sm"
                className="flex-1"
              >
                Cancel
              </Button>
              {onDelete && (
                <Button 
                  onClick={handleDelete} 
                  variant="ghost" 
                  size="sm"
                  className="text-red-600 hover:text-red-700"
                >
                  Delete
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isCompleted) {
    return (
      <Card className={cn('border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30', className)}>
        <CardContent className="text-center py-8">
          {context === 'home' ? (
            <>
              <h3 className="text-xl font-semibold text-cyan-600 dark:text-cyan-300 mb-2">
                Great job!
              </h3>
              <p className="text-gray-700 dark:text-slate-100/80 mb-6">
                You just protected your boundaries and took care of yourself.
              </p>
              {autoReturnCountdown > 0 ? (
                <div className="text-sm text-gray-600 dark:text-slate-100/60 mb-4">
                  Returning to home in {autoReturnCountdown} seconds...
                </div>
              ) : (
                <Button onClick={handleReset} variant="outline">
                  Return to Home
                </Button>
              )}
            </>
          ) : (
            <>
              <h3 className="text-xl font-semibold text-cyan-600 dark:text-cyan-300 mb-2">
                Great job!
              </h3>
              <p className="text-gray-700 dark:text-slate-100/80 mb-6">
                You just protected your boundaries and took care of yourself.
              </p>
              {autoReturnCountdown > 0 ? (
                <div className="text-sm text-gray-600 dark:text-slate-100/60 mb-4">
                  Returning to rituals in {autoReturnCountdown} seconds...
                </div>
              ) : (
                <Button onClick={handleReset} variant="outline">
                  Back to Rituals
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>
    )
  }

  if (isActive) {
    const isBreathing = isBreathingExercise(ritual)
    
    return (
      <Card className={cn('border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30', className)}>
        <CardHeader>
          <CardTitle className="text-center text-gray-900 dark:text-white">{ritual.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center mb-6">
            <p className="text-gray-700 dark:text-slate-100/80 mb-4">{ritual.instructions}</p>
          </div>
          
          {isBreathing ? (
            <BreathingTimer
              duration={ritual.duration_seconds}
              instructions={ritual.instructions}
              onComplete={handleComplete}
              autoStart
              className="mb-6"
            />
          ) : (
            <Timer
              duration={ritual.duration_seconds}
              onComplete={handleComplete}
              autoStart
              className="mb-6"
            />
          )}
          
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
    <Card className={cn('border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30', className)}>
      <CardHeader>
        <CardTitle className="text-center text-gray-900 dark:text-white">{ritual.title}</CardTitle>
        <div className="text-center">
          {isPreferred && (
            <div className="text-xs text-cyan-600 dark:text-cyan-300 font-medium">
              Your Preferred {ritual.kind === 'enter' ? 'Enter' : 'Exit'} Ritual
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-center mb-6">
          <p className="text-gray-700 dark:text-slate-100/80 mb-4">{ritual.instructions}</p>
          <p className="text-sm text-gray-600 dark:text-slate-100/60">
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

          {/* Show edit/delete buttons for editable rituals */}
          {isEditable && (
            <div className="flex space-x-2">
              <Button 
                onClick={handleEdit}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                Edit
              </Button>
              {onDelete && (
                <Button 
                  onClick={handleDelete}
                  variant="ghost"
                  size="sm"
                  className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                >
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

