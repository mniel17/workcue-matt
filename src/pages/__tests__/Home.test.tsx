import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { Home } from '../Home'
import * as useInstantAuth from '@/hooks/useInstantAuth'
import * as useInstantRituals from '@/hooks/useInstantRituals'

vi.mock('@/hooks/useInstantAuth')
vi.mock('@/hooks/useInstantRituals')
vi.mock('@/hooks/useOnlineQueue', () => ({
  useOnlineQueue: () => ({
    queueTransition: vi.fn()
  })
}))

describe('Home', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders enter and exit transition options', () => {
    vi.mocked(useInstantAuth.useInstantAuth).mockReturnValue({
      user: { id: '1', email: 'test@test.com' },
      profile: null,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      refreshProfile: vi.fn()
    })

    vi.mocked(useInstantRituals.useInstantRituals).mockReturnValue({
      getRitualsByKind: vi.fn(() => []),
      getPreferredRitual: vi.fn(() => null),
      createRitual: vi.fn(),
      updateRitual: vi.fn(),
      deleteRitual: vi.fn(),
      error: null
    })

    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    )

    expect(screen.getByText('Enter Transition')).toBeInTheDocument()
    expect(screen.getByText('Exit Transition')).toBeInTheDocument()
  })

  it('shows error state when rituals fail to load', () => {
    vi.mocked(useInstantAuth.useInstantAuth).mockReturnValue({
      user: { id: '1', email: 'test@test.com' },
      profile: null,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      refreshProfile: vi.fn()
    })

    vi.mocked(useInstantRituals.useInstantRituals).mockReturnValue({
      getRitualsByKind: vi.fn(() => []),
      getPreferredRitual: vi.fn(() => null),
      createRitual: vi.fn(),
      updateRitual: vi.fn(),
      deleteRitual: vi.fn(),
      error: 'Failed to load rituals'
    })

    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    )

    expect(screen.getByText('Unable to Load Rituals')).toBeInTheDocument()
    expect(screen.getByText('Failed to load rituals')).toBeInTheDocument()
  })
})

