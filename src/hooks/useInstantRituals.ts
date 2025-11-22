import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { instantCache, cacheKeys } from '@/lib/instantCache'
import type { Ritual } from '@/types'

export function useInstantRituals() {
  // Initialize with cached data immediately - no loading state
  const [rituals, setRituals] = useState<Ritual[]>(() => {
    return instantCache.get<Ritual[]>(cacheKeys.rituals) || []
  })

  const [error, setError] = useState<string | null>(null)

  const loadRituals = useCallback(async () => {
    // If we already have data, don't show loading
    if (instantCache.has(cacheKeys.rituals)) {
      return
    }

    try {
      setError(null)
      
      // Add timeout to prevent hanging
      const ritualsPromise = supabase
        .from('rituals')
        .select('*')
        .or('is_default.eq.true,owner_id.not.is.null')
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false })
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Rituals loading timeout after 5 seconds')), 5000)
      )
      
      const { data: ritualsData, error: ritualsError } = await Promise.race([ritualsPromise, timeoutPromise]) as any
      
      if (ritualsError) {
        throw ritualsError
      }

      const rituals = ritualsData || []
      setRituals(rituals)
      instantCache.set(cacheKeys.rituals, rituals)
    } catch (error) {
      console.error('Error loading rituals:', error)
      setError(error instanceof Error ? error.message : 'Failed to load rituals')
      
      // Use fallback rituals
      const fallbackRituals: Ritual[] = [
        {
          id: '1',
          title: '60-second Breath + Intention',
          instructions: 'Take 2 deep breaths, then say out loud your focus for this shift or clinical work. Set your intention to be present and caring.',
          duration_seconds: 60,
          kind: 'enter',
          owner_id: 'default',
          is_default: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '2',
          title: 'Gratitude Reflection',
          instructions: 'Think of one thing that went well today. Take a moment to appreciate the impact you had.',
          duration_seconds: 90,
          kind: 'exit',
          owner_id: 'default',
          is_default: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]
      
      setRituals(fallbackRituals)
      instantCache.set(cacheKeys.rituals, fallbackRituals)
    }
  }, [])

  useEffect(() => {
    loadRituals()
  }, [loadRituals])

  const getRitualsByKind = useCallback((kind: 'enter' | 'exit') => {
    return rituals.filter(ritual => ritual.kind === kind)
  }, [rituals])

  const getPreferredRitual = useCallback((kind: 'enter' | 'exit', profile?: any) => {
    if (!profile) return null
    
    const preferredId = kind === 'enter' 
      ? profile.preferred_enter_ritual_id 
      : profile.preferred_exit_ritual_id
    
    if (!preferredId) return null
    
    return rituals.find(ritual => ritual.id === preferredId) || null
  }, [rituals])

  const createRitual = async (ritual: Omit<Ritual, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data: newRitual, error } = await supabase
        .from('rituals')
        .insert(ritual)
        .select()
        .single()

      if (error) throw error

      const updatedRituals = [...rituals, newRitual]
      setRituals(updatedRituals)
      instantCache.set(cacheKeys.rituals, updatedRituals)
      
      return { data: newRitual, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const updateRitual = async (id: string, updates: Partial<Ritual>) => {
    try {
      const { data: updatedRitual, error } = await supabase
        .from('rituals')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      const updatedRituals = rituals.map(ritual => 
        ritual.id === id ? updatedRitual : ritual
      )
      setRituals(updatedRituals)
      instantCache.set(cacheKeys.rituals, updatedRituals)
      
      return { data: updatedRitual, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const deleteRitual = async (id: string) => {
    try {
      const { error } = await supabase
        .from('rituals')
        .delete()
        .eq('id', id)

      if (error) throw error

      const updatedRituals = rituals.filter(ritual => ritual.id !== id)
      setRituals(updatedRituals)
      instantCache.set(cacheKeys.rituals, updatedRituals)
      
      return { error: null }
    } catch (error) {
      return { error }
    }
  }

  return {
    rituals,
    error,
    getRitualsByKind,
    getPreferredRitual,
    createRitual,
    updateRitual,
    deleteRitual,
    refetch: loadRituals
  }
}
