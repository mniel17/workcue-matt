import { useState, useEffect } from 'react'
import { db } from '@/lib/supabase'
import type { Ritual, RitualKind } from '@/types'

export function useRituals(kind?: RitualKind) {
  const [rituals, setRituals] = useState<Ritual[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    console.log('useRituals: useEffect triggered, kind:', kind)
    loadRituals()
  }, [kind])

  const loadRituals = async () => {
    try {
      setLoading(true)
      setError(null)
      console.log('useRituals: Loading rituals, kind:', kind)
      
      // Add timeout to prevent hanging
      const ritualsPromise = db.getRituals(kind)
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Rituals loading timeout after 5 seconds')), 5000)
      )
      
      const data = await Promise.race([ritualsPromise, timeoutPromise]) as any
      console.log('useRituals: Loaded rituals:', data)
      setRituals(data)
    } catch (err) {
      console.error('Error loading rituals:', err)
      // If Supabase isn't configured or times out, provide default rituals
      if (err instanceof Error && (err.message.includes('Missing Supabase environment variables') || err.message.includes('relation "public.rituals" does not exist') || err.message.includes('timeout'))) {
        const defaultRituals = [
          {
            id: 'default-enter-1',
            owner_id: 'default',
            kind: 'enter' as const,
            title: '60-second Breath + Intention',
            instructions: 'Take 2 deep breaths, then say out loud your focus for this shift or clinical work. Set your intention to be present and caring.',
            duration_seconds: 60,
            is_default: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: 'default-exit-1',
            owner_id: 'default',
            kind: 'exit' as const,
            title: '90-second Decompress',
            instructions: 'Box breathing: inhale 4 counts, hold 4, exhale 4, hold 4. Repeat 4 times. Drop your shoulders and say "off duty now".',
            duration_seconds: 90,
            is_default: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ]
        setRituals(defaultRituals)
        setError(null)
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load rituals')
      }
    } finally {
      setLoading(false)
    }
  }

  const createRitual = async (ritual: Omit<Ritual, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newRitual = await db.createRitual(ritual)
      setRituals(prev => [newRitual, ...prev])
      return { data: newRitual, error: null }
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to create ritual'
      return { data: null, error }
    }
  }

  const updateRitual = async (id: string, updates: Partial<Ritual>) => {
    try {
      const updatedRitual = await db.updateRitual(id, updates)
      setRituals(prev => prev.map(r => r.id === id ? updatedRitual : r))
      return { data: updatedRitual, error: null }
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to update ritual'
      return { data: null, error }
    }
  }

  const deleteRitual = async (id: string) => {
    try {
      await db.deleteRitual(id)
      setRituals(prev => prev.filter(r => r.id !== id))
      return { error: null }
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to delete ritual'
      return { error }
    }
  }

  const getRitualsByKind = (kind: RitualKind) => {
    console.log('useRituals: getRitualsByKind called with kind:', kind, 'rituals length:', rituals.length)
    const filtered = rituals.filter(r => r.kind === kind)
    console.log('useRituals: getRitualsByKind returning:', filtered.length, 'rituals')
    return filtered
  }

  const getDefaultRituals = () => {
    return rituals.filter(r => r.is_default)
  }

  const getUserRituals = () => {
    return rituals.filter(r => !r.is_default)
  }

  return {
    rituals,
    loading,
    error,
    createRitual,
    updateRitual,
    deleteRitual,
    getRitualsByKind,
    getDefaultRituals,
    getUserRituals,
    refetch: loadRituals
  }
}
