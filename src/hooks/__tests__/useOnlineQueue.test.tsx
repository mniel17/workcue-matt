import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useOnlineQueue } from '../useOnlineQueue'
import * as supabase from '@/lib/supabase'
import * as pwaModule from '@/lib/pwa'

vi.mock('@/lib/supabase')
vi.mock('@/lib/pwa', () => ({
  pwa: {
    isOnline: vi.fn(() => true),
    onNetworkChange: vi.fn(() => () => {}), // Returns cleanup function
    getOfflineData: vi.fn(() => Promise.resolve(null)),
    storeOfflineData: vi.fn(() => Promise.resolve())
  }
}))

describe('useOnlineQueue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    vi.mocked(pwaModule.pwa.isOnline).mockReturnValue(true)
    vi.mocked(pwaModule.pwa.getOfflineData).mockResolvedValue(null)
    vi.mocked(pwaModule.pwa.storeOfflineData).mockResolvedValue(undefined)
    vi.mocked(pwaModule.pwa.onNetworkChange).mockReturnValue(() => {})
  })

  it('queues transitions when offline', async () => {
    vi.mocked(pwaModule.pwa.isOnline).mockReturnValue(false)
    
    const { result } = renderHook(() => useOnlineQueue('user-1'))

    await waitFor(() => {
      expect(result.current.queueTransition).toBeDefined()
    })

    await act(async () => {
      await result.current.queueTransition({
        user_id: 'user-1',
        ritual_id: 'ritual-1',
        kind: 'enter',
        completed_at: new Date().toISOString()
      })
    })

    // Check that storeOfflineData was called
    expect(pwaModule.pwa.storeOfflineData).toHaveBeenCalled()
    
    // Verify the stored data structure
    const callArgs = vi.mocked(pwaModule.pwa.storeOfflineData).mock.calls[0]
    expect(callArgs[0]).toBe('transitions_user-1')
    expect(Array.isArray(callArgs[1])).toBe(true)
    expect(callArgs[1][0].ritual_id).toBe('ritual-1')
  })

  it('syncs transitions immediately when online', async () => {
    vi.mocked(pwaModule.pwa.isOnline).mockReturnValue(true)
    vi.mocked(supabase.db.createTransition).mockResolvedValue({ id: 'transition-1' } as any)
    
    const { result } = renderHook(() => useOnlineQueue('user-1'))

    await waitFor(() => {
      expect(result.current.queueTransition).toBeDefined()
    })

    await act(async () => {
      await result.current.queueTransition({
        user_id: 'user-1',
        ritual_id: 'ritual-1',
        kind: 'enter',
        completed_at: new Date().toISOString()
      })
    })

    await waitFor(() => {
      expect(supabase.db.createTransition).toHaveBeenCalled()
    })
  })
})

