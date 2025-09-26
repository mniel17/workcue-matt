import { useState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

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

  return (
    <div className={cn('flex flex-col items-center space-y-4', className)}>
      {/* Timer Display */}
      <div className="relative p-8">
        <div className="text-3xl font-mono font-bold text-primary-600 tracking-wider">
          {formatTime(timeLeft)}
        </div>
        
        {/* Progress Ring */}
        {showProgress && (
          <div className="absolute -inset-6 flex items-center justify-center pointer-events-none">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-gray-200"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-primary-600 transition-all duration-1000 ease-linear"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={`${progress}, 100`}
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex space-x-3">
        {!isRunning ? (
          <button
            onClick={start}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors min-h-[48px] min-w-[80px] text-base font-medium"
          >
            Start
          </button>
        ) : isPaused ? (
          <button
            onClick={resume}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors min-h-[48px] min-w-[80px] text-base font-medium"
          >
            Resume
          </button>
        ) : (
          <button
            onClick={pause}
            className="px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors min-h-[48px] min-w-[80px] text-base font-medium"
          >
            Pause
          </button>
        )}
        
        <button
          onClick={reset}
          className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors min-h-[48px] min-w-[80px] text-base font-medium"
        >
          Reset
        </button>
      </div>

    </div>
  )
}

