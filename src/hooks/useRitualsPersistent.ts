import { useState, useEffect, useCallback } from 'react'
import { db } from '@/lib/supabase'
import { useCache } from '@/contexts/CacheContext'
import type { Ritual } from '@/types'

export function useRitualsPersistent() {
  const [rituals, setRituals] = useState<Ritual[]>(() => {
    // Initialize with cached data immediately to prevent loading state
    const cacheKey = 'rituals'
    const stored = localStorage.getItem(cacheKey)
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch (error) {
        console.error('Error parsing stored rituals:', error)
      }
    }
    return []
  })
  const [loading, setLoading] = useState(() => {
    // Only show loading if we don't have cached data
    const cacheKey = 'rituals'
    const stored = localStorage.getItem(cacheKey)
    return !stored
  })
  const [error, setError] = useState<string | null>(null)
  const { getCache, setCache, isCached } = useCache()

  const loadRituals = useCallback(async () => {
    const cacheKey = 'rituals'
    
    // Check cache first
    if (isCached(cacheKey)) {
      const cachedRituals = getCache(cacheKey)
      setRituals(cachedRituals)
      setLoading(false)
      return
    }

    // Check localStorage for preloaded data
    const stored = localStorage.getItem(cacheKey)
    if (stored) {
      try {
        const parsedRituals = JSON.parse(stored)
        setRituals(parsedRituals)
        setCache(cacheKey, parsedRituals)
        setLoading(false)
        return
      } catch (error) {
        console.error('Error parsing stored rituals:', error)
      }
    }

    try {
      setLoading(true)
      setError(null)

      // Add timeout to prevent hanging
      const ritualsPromise = db.getRituals()
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Rituals loading timeout after 5 seconds')), 5000)
      )
      
      const ritualsData = await Promise.race([ritualsPromise, timeoutPromise]) as Ritual[]
      setRituals(ritualsData)
      
      // Cache the rituals data
      setCache(cacheKey, ritualsData)
    } catch (error) {
      console.error('Error loading rituals:', error)
      setError(error instanceof Error ? error.message : 'Failed to load rituals')
      
      // Use fallback rituals if available in cache or create defaults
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
      setCache(cacheKey, fallbackRituals)
    } finally {
      setLoading(false)
    }
  }, [getCache, setCache, isCached])

  useEffect(() => {
    loadRituals()
  }, [loadRituals])

  const getRitualsByKind = useCallback((kind: 'enter' | 'exit') => {
    return rituals.filter(ritual => ritual.kind === kind)
  }, [rituals])

  const createRitual = async (ritual: Omit<Ritual, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newRitual = await db.createRitual(ritual)
      setRituals(prev => [...prev, newRitual])
      
      // Update cache
      const cacheKey = 'rituals'
      setCache(cacheKey, [...rituals, newRitual])
      
      return { data: newRitual, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const updateRitual = async (id: string, updates: Partial<Ritual>) => {
    try {
      const updatedRitual = await db.updateRitual(id, updates)
      setRituals(prev => prev.map(ritual => 
        ritual.id === id ? updatedRitual : ritual
      ))
      
      // Update cache
      const cacheKey = 'rituals'
      const updatedRituals = rituals.map(ritual => 
        ritual.id === id ? updatedRitual : ritual
      )
      setCache(cacheKey, updatedRituals)
      
      return { data: updatedRitual, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const deleteRitual = async (id: string) => {
    try {
      await db.deleteRitual(id)
      setRituals(prev => prev.filter(ritual => ritual.id !== id))
      
      // Update cache
      const cacheKey = 'rituals'
      const updatedRituals = rituals.filter(ritual => ritual.id !== id)
      setCache(cacheKey, updatedRituals)
      
      return { error: null }
    } catch (error) {
      return { error }
    }
  }

  return {
    rituals,
    loading,
    error,
    getRitualsByKind,
    createRitual,
    updateRitual,
    deleteRitual,
    refetch: loadRituals
  }
}
