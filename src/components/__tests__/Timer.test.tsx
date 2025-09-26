import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Timer } from '../Timer'

describe('Timer', () => {
  it('renders with initial time', () => {
    const onComplete = vi.fn()
    render(<Timer duration={60} onComplete={onComplete} />)
    
    expect(screen.getByText('1:00')).toBeInTheDocument()
    expect(screen.getByText('Ready to start')).toBeInTheDocument()
  })

  it('starts timer when start button is clicked', async () => {
    const onComplete = vi.fn()
    render(<Timer duration={5} onComplete={onComplete} />)
    
    const startButton = screen.getByText('Start')
    fireEvent.click(startButton)
    
    expect(screen.getByText('Running...')).toBeInTheDocument()
    expect(screen.getByText('Pause')).toBeInTheDocument()
  })

  it('pauses and resumes timer', () => {
    const onComplete = vi.fn()
    const onPause = vi.fn()
    const onResume = vi.fn()
    
    render(
      <Timer 
        duration={60} 
        onComplete={onComplete} 
        onPause={onPause}
        onResume={onResume}
      />
    )
    
    // Start timer
    fireEvent.click(screen.getByText('Start'))
    
    // Pause timer
    fireEvent.click(screen.getByText('Pause'))
    expect(onPause).toHaveBeenCalled()
    expect(screen.getByText('Paused')).toBeInTheDocument()
    
    // Resume timer
    fireEvent.click(screen.getByText('Resume'))
    expect(onResume).toHaveBeenCalled()
    expect(screen.getByText('Running...')).toBeInTheDocument()
  })

  it('resets timer', () => {
    const onComplete = vi.fn()
    render(<Timer duration={60} onComplete={onComplete} />)
    
    // Start timer
    fireEvent.click(screen.getByText('Start'))
    
    // Reset timer
    fireEvent.click(screen.getByText('Reset'))
    
    expect(screen.getByText('1:00')).toBeInTheDocument()
    expect(screen.getByText('Ready to start')).toBeInTheDocument()
  })

  it('calls onComplete when timer reaches zero', async () => {
    const onComplete = vi.fn()
    render(<Timer duration={1} onComplete={onComplete} />)
    
    fireEvent.click(screen.getByText('Start'))
    
    await waitFor(() => {
      expect(onComplete).toHaveBeenCalled()
    }, { timeout: 2000 })
  })

  it('formats time correctly', () => {
    const onComplete = vi.fn()
    const { rerender } = render(<Timer duration={125} onComplete={onComplete} />)
    expect(screen.getByText('2:05')).toBeInTheDocument()
    
    rerender(<Timer duration={5} onComplete={onComplete} />)
    expect(screen.getByText('0:05')).toBeInTheDocument()
  })
})

