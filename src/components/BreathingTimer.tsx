import { useState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { parseBreathingPattern, getBreathingCycleDuration, getCyclesForDuration } from '@/lib/breathingPatterns'
import type { BreathingPattern } from '@/types'

interface BreathingTimerProps {
  duration: number // total duration in seconds
  instructions: string // ritual instructions to parse
  onComplete: () => void
  onPause?: () => void
  onResume?: () => void
  className?: string
  autoStart?: boolean
}

type BreathingPhase = 'inhale' | 'hold' | 'exhale' | 'holdExhale'

export function BreathingTimer({
  duration,
  instructions,
  onComplete,
  onPause,
  onResume,
  className,
  autoStart = false
}: BreathingTimerProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentPhase, setCurrentPhase] = useState<BreathingPhase>('inhale')
  const [timeLeft, setTimeLeft] = useState(duration)
  const [phaseTimeLeft, setPhaseTimeLeft] = useState(0)
  const [phaseProgress, setPhaseProgress] = useState(0) // 0 to 1, progress through current phase
  const [cycleCount, setCycleCount] = useState(0)
  
  const patternRef = useRef<BreathingPattern | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const phaseIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  // Parse breathing pattern on mount
  useEffect(() => {
    const parsed = parseBreathingPattern(instructions)
    patternRef.current = parsed
    
    if (parsed) {
      // Initialize phase time based on pattern
      setPhaseTimeLeft(parsed.inhale)
    }
  }, [instructions])

  // Handle phase transitions and smooth animation
  useEffect(() => {
    if (!isRunning || isPaused || !patternRef.current) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
      return
    }

    const pattern = patternRef.current
    let currentPhaseIndex = 0
    let phaseStartTime = Date.now()
    
    const phases: Array<{ phase: BreathingPhase; duration: number }> = [
      { phase: 'inhale', duration: pattern.inhale },
      ...(pattern.hold ? [{ phase: 'hold', duration: pattern.hold }] : []),
      { phase: 'exhale', duration: pattern.exhale },
      ...(pattern.holdExhale ? [{ phase: 'holdExhale', duration: pattern.holdExhale }] : [])
    ]

    let currentPhaseDuration = phases[0].duration

    // Smooth animation using requestAnimationFrame
    const animate = () => {
      if (!isRunning || isPaused) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
          animationFrameRef.current = null
        }
        return
      }
      
      const elapsed = (Date.now() - phaseStartTime) / 1000 // seconds
      const progress = Math.min(elapsed / currentPhaseDuration, 1)
      setPhaseProgress(progress)
      
      // Update phase time left (for display)
      const timeRemaining = Math.max(0, currentPhaseDuration - elapsed)
      const roundedTimeRemaining = Math.ceil(timeRemaining)
      setPhaseTimeLeft(roundedTimeRemaining)
      
      // Check if phase is complete
      if (progress >= 1) {
        // Move to next phase
        currentPhaseIndex = (currentPhaseIndex + 1) % phases.length
        const nextPhase = phases[currentPhaseIndex]
        setCurrentPhase(nextPhase.phase)
        phaseStartTime = Date.now()
        currentPhaseDuration = nextPhase.duration
        setPhaseProgress(0)
        setPhaseTimeLeft(nextPhase.duration)
        
        // If we completed a full cycle, increment cycle count
        if (currentPhaseIndex === 0) {
          setCycleCount(c => c + 1)
        }
      }
      
      animationFrameRef.current = requestAnimationFrame(animate)
    }
    
    animationFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
    }
  }, [isRunning, isPaused])

  // Handle overall timer
  useEffect(() => {
    if (isRunning && !isPaused && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false)
            onComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, isPaused, timeLeft, onComplete])

  // Auto-start
  useEffect(() => {
    if (autoStart && !isRunning && patternRef.current) {
      setIsRunning(true)
      setIsPaused(false)
      // Reset phase progress when starting
      setPhaseProgress(0)
      if (patternRef.current) {
        setPhaseTimeLeft(patternRef.current.inhale)
      }
    }
  }, [autoStart, isRunning])

  // Reset when duration changes
  useEffect(() => {
    setTimeLeft(duration)
    if (patternRef.current) {
      setPhaseTimeLeft(patternRef.current.inhale)
      setCurrentPhase('inhale')
      setPhaseProgress(0)
      setCycleCount(0)
    }
  }, [duration])

  const start = () => {
    setIsRunning(true)
    setIsPaused(false)
  }

  const pause = () => {
    setIsPaused(true)
    onPause?.()
  }

  const resume = () => {
    setIsPaused(false)
    onResume?.()
  }

  const reset = () => {
    setIsRunning(false)
    setIsPaused(false)
    setTimeLeft(duration)
    if (patternRef.current) {
      setPhaseTimeLeft(patternRef.current.inhale)
      setCurrentPhase('inhale')
      setPhaseProgress(0)
      setCycleCount(0)
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const pattern = patternRef.current

  // If no pattern detected, show regular timer
  if (!pattern) {
    return (
      <div className={cn('flex flex-col items-center space-y-6', className)}>
        <div className="text-center text-slate-100/80">
          <p>No breathing pattern detected. Using standard timer.</p>
          <div className="text-5xl font-bold text-white mt-4">{formatTime(timeLeft)}</div>
        </div>
      </div>
    )
  }

  // Calculate scale based on current phase and progress
  const getCurrentScale = () => {
    const baseScale = 1.0 // Starting scale
    const inhaleMaxScale = 1.2 // Reduced to prevent text overlap
    const exhaleMinScale = 0.85 // Slightly larger to reduce jump
    
    switch (currentPhase) {
      case 'inhale':
        // Progressively expand from exhaleMinScale to inhaleMaxScale
        // This ensures smooth transition from holdExhale -> inhale
        return exhaleMinScale + (inhaleMaxScale - exhaleMinScale) * phaseProgress
      case 'hold':
        // Stay at expanded scale
        return inhaleMaxScale
      case 'exhale':
        // Progressively contract from inhaleMaxScale to exhaleMinScale
        return inhaleMaxScale - (inhaleMaxScale - exhaleMinScale) * phaseProgress
      case 'holdExhale':
        // Stay at contracted scale
        return exhaleMinScale
      default:
        return baseScale
    }
  }

  // Get phase info for display
  const getPhaseInfo = () => {
    switch (currentPhase) {
      case 'inhale':
        return {
          label: 'Inhale',
          duration: pattern.inhale,
          color: 'from-cyan-400 to-cyan-500'
        }
      case 'hold':
        return {
          label: 'Hold',
          duration: pattern.hold || 0,
          color: 'from-cyan-500 to-cyan-600'
        }
      case 'exhale':
        return {
          label: 'Exhale',
          duration: pattern.exhale,
          color: 'from-cyan-600 to-cyan-400'
        }
      case 'holdExhale':
        return {
          label: 'Hold',
          duration: pattern.holdExhale || 0,
          color: 'from-cyan-400 to-cyan-300'
        }
    }
  }

  const phaseInfo = getPhaseInfo()
  const currentScale = getCurrentScale()
  const cycleDuration = getBreathingCycleDuration(pattern)
  const totalCycles = getCyclesForDuration(pattern, duration)

  return (
    <div className={cn('flex flex-col items-center space-y-6', className)}>
      {/* Breathing Bubble */}
      <div className="relative flex items-center justify-center">
        {/* Outer glow */}
        {isRunning && !isPaused && (
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400/20 to-cyan-600/20 blur-xl animate-pulse" />
        )}
        
        {/* Animated Bubble */}
        <div
          className={cn(
            'w-48 h-48 rounded-full bg-gradient-to-br',
            phaseInfo.color,
            isPaused && 'opacity-50'
          )}
          style={{
            transform: `scale(${currentScale})`,
            transition: 'none' // No CSS transition - we update via requestAnimationFrame for smooth animation
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl font-semibold text-white mb-2">
                {phaseInfo.label}
              </div>
              <div className="text-sm text-cyan-100">
                {phaseTimeLeft}s
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cycle Info */}
      <div className="text-center space-y-2">
        <div className="text-lg font-semibold text-white">
          Cycle {cycleCount + 1} {totalCycles > 0 && `of ~${totalCycles}`}
        </div>
        <div className="text-sm text-slate-100/60">
          {formatTime(timeLeft)} remaining
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        {!isRunning ? (
          <button
            onClick={start}
            className="group relative flex items-center justify-center w-14 h-14 bg-gradient-to-br from-cyan-400 to-cyan-500 text-[#041128] rounded-full shadow-lg shadow-cyan-400/25 hover:shadow-xl hover:shadow-cyan-400/40 transition-all duration-300 hover:scale-110 active:scale-95"
            aria-label="Start breathing"
          >
            <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
            </svg>
          </button>
        ) : isPaused ? (
          <button
            onClick={resume}
            className="group relative flex items-center justify-center w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-full shadow-lg shadow-green-500/50 hover:shadow-xl hover:shadow-green-500/60 transition-all duration-300 hover:scale-110 active:scale-95"
            aria-label="Resume breathing"
          >
            <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
            </svg>
          </button>
        ) : (
          <button
            onClick={pause}
            className="group relative flex items-center justify-center w-14 h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-full shadow-lg shadow-yellow-500/50 hover:shadow-xl hover:shadow-yellow-500/60 transition-all duration-300 hover:scale-110 active:scale-95"
            aria-label="Pause breathing"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </button>
        )}
        
        <button
          onClick={reset}
          className="flex items-center justify-center w-14 h-14 bg-white/10 border border-cyan-300/20 text-cyan-100 rounded-full shadow-md hover:shadow-lg hover:bg-white/20 transition-all duration-300 hover:scale-110 active:scale-95"
          aria-label="Reset breathing"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {/* Pattern Info */}
      <div className="text-center text-xs text-slate-100/60">
        {pattern.inhale}-{pattern.hold || 0}-{pattern.exhale}-{pattern.holdExhale || 0} breathing
      </div>
    </div>
  )
}

