import { useState, useEffect, useRef, useId } from 'react'
import { cn } from '@/lib/utils'
import { Play, Pause, RotateCcw } from 'lucide-react'

interface TimerProps {
  duration: number // in seconds
  onComplete: () => void
  onPause?: () => void
  onResume?: () => void
  className?: string
  showProgress?: boolean
  autoStart?: boolean
}

export function Timer({ 
  duration, 
  onComplete, 
  onPause, 
  onResume, 
  className,
  showProgress = true,
  autoStart = false
}: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration)
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const gradientId = useId()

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

  // Start automatically on mount/update when autoStart is enabled
  useEffect(() => {
    if (autoStart && !isRunning) {
      setIsRunning(true)
      setIsPaused(false)
    }
  }, [autoStart])

  // Reset timeLeft when duration changes
  useEffect(() => {
    setTimeLeft(duration)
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
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const progress = duration > 0 ? ((duration - timeLeft) / duration) * 100 : 0
  const circumference = 2 * Math.PI * 45 // radius of 45
  const strokeDashoffset = circumference - (progress / 100) * circumference

  return (
    <div className={cn('flex flex-col items-center space-y-6', className)}>
      {/* Modern Circular Timer */}
      <div className="relative flex items-center justify-center">
        {/* Outer glow ring */}
        {showProgress && isRunning && !isPaused && (
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-400/20 to-primary-600/20 blur-xl animate-pulse" />
        )}
        
        {/* Progress Circle */}
        {showProgress && (
          <svg 
            className="w-48 h-48 transform -rotate-90 transition-transform duration-300"
            viewBox="0 0 100 100"
          >
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-gray-100 dark:text-gray-800"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={`url(#gradient-${gradientId})`}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-linear"
              style={{
                filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.5))'
              }}
            />
            {/* Gradient definition */}
            <defs>
              <linearGradient id={`gradient-${gradientId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
        )}
        
        {/* Time Display */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={cn(
            "text-5xl font-bold tracking-tight transition-all duration-300",
            isRunning && !isPaused ? "text-primary-600" : "text-gray-700",
            isPaused && "text-yellow-600"
          )}>
            {formatTime(timeLeft)}
          </div>
        </div>
      </div>

      {/* Modern Controls */}
      <div className="flex items-center gap-3">
        {!isRunning ? (
          <button
            onClick={start}
            className="group relative flex items-center justify-center w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-full shadow-lg shadow-primary-500/50 hover:shadow-xl hover:shadow-primary-500/60 transition-all duration-300 hover:scale-110 active:scale-95"
            aria-label="Start timer"
          >
            <Play className="w-6 h-6 ml-1" fill="currentColor" />
          </button>
        ) : isPaused ? (
          <button
            onClick={resume}
            className="group relative flex items-center justify-center w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-full shadow-lg shadow-green-500/50 hover:shadow-xl hover:shadow-green-500/60 transition-all duration-300 hover:scale-110 active:scale-95"
            aria-label="Resume timer"
          >
            <Play className="w-6 h-6 ml-1" fill="currentColor" />
          </button>
        ) : (
          <button
            onClick={pause}
            className="group relative flex items-center justify-center w-14 h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-full shadow-lg shadow-yellow-500/50 hover:shadow-xl hover:shadow-yellow-500/60 transition-all duration-300 hover:scale-110 active:scale-95"
            aria-label="Pause timer"
          >
            <Pause className="w-6 h-6" fill="currentColor" />
          </button>
        )}
        
        <button
          onClick={reset}
          className="flex items-center justify-center w-14 h-14 bg-white border-2 border-gray-300 text-gray-700 rounded-full shadow-md hover:shadow-lg hover:border-gray-400 transition-all duration-300 hover:scale-110 active:scale-95"
          aria-label="Reset timer"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}

