import { useState, useEffect } from 'react'
import { db } from '@/lib/supabase'
import { pwa } from '@/lib/pwa'
import type { QueuedTransition, Transition } from '@/types'

export function useOnlineQueue(userId?: string) {
  const [queuedTransitions, setQueuedTransitions] = useState<QueuedTransition[]>([])
  const [isOnline, setIsOnline] = useState(pwa.isOnline())
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    if (userId) {
      loadQueuedTransitions()
    }
  }, [userId])

  useEffect(() => {
    const unsubscribe = pwa.onNetworkChange((online) => {
      setIsOnline(online)
      if (online && userId) {
        syncQueuedTransitions()
      }
    })

    return unsubscribe
  }, [userId])

  const loadQueuedTransitions = async () => {
    if (!userId) return

    try {
      const data = await pwa.getOfflineData(`transitions_${userId}`)
      if (data) {
        setQueuedTransitions(data)
      }
    } catch (error) {
      console.error('Error loading queued transitions:', error)
    }
  }

  const saveQueuedTransitions = async (transitions: QueuedTransition[]) => {
    if (!userId) return

    try {
      await pwa.storeOfflineData(`transitions_${userId}`, transitions)
      setQueuedTransitions(transitions)
    } catch (error) {
      console.error('Error saving queued transitions:', error)
    }
  }

  const queueTransition = async (transition: Omit<Transition, 'id'>) => {
    console.debug('[Queue] queueTransition called with:', transition)
    
    if (!userId) {
      console.error('[Queue] No user ID provided')
      return { error: new Error('No user ID') }
    }

    const queuedTransition: QueuedTransition = {
      id: crypto.randomUUID(),
      ...transition,
      synced: false
    }

    console.debug('[Queue] Created queued transition:', queuedTransition)

    try {
      const updated = [...queuedTransitions, queuedTransition]
      await saveQueuedTransitions(updated)
      console.debug('[Queue] Saved to local storage')

      // If online, try to sync immediately
      if (isOnline) {
        console.debug('[Queue] Online, syncing immediately')
        await syncTransition(queuedTransition)
      } else {
        console.debug('[Queue] Offline, will sync later')
      }

      return { data: queuedTransition, error: null }
    } catch (error) {
      console.error('[Queue] Error in queueTransition:', error)
      return { data: null, error }
    }
  }

  const syncTransition = async (queuedTransition: QueuedTransition) => {
    console.debug('[Queue] syncTransition called with:', queuedTransition)
    
    try {
      const { user_id, ritual_id, kind, completed_at } = queuedTransition
      const transitionData = {
        user_id,
        ritual_id,
        kind,
        completed_at
      }
      
      console.debug('[Queue] Calling db.createTransition with:', transitionData)
      const result = await db.createTransition(transitionData)
      console.debug('[Queue] db.createTransition returned:', result)

      // Mark as synced
      const updated = queuedTransitions.map(t => 
        t.id === queuedTransition.id ? { ...t, synced: true } : t
      )
      await saveQueuedTransitions(updated)
      console.debug('[Queue] Marked transition as synced')

      return { error: null }
    } catch (error) {
      console.error('[Queue] Error syncing transition:', error)
      return { error }
    }
  }

  const syncQueuedTransitions = async () => {
    if (!userId || syncing) return

    setSyncing(true)
    const unsynced = queuedTransitions.filter(t => !t.synced)

    try {
      for (const transition of unsynced) {
        await syncTransition(transition)
      }

      // Clean up synced transitions after a delay
      setTimeout(() => {
        const stillUnsynced = queuedTransitions.filter(t => !t.synced)
        saveQueuedTransitions(stillUnsynced)
      }, 1000)

    } catch (error) {
      console.error('Error syncing queued transitions:', error)
    } finally {
      setSyncing(false)
    }
  }

  const clearSyncedTransitions = async () => {
    if (!userId) return

    const unsynced = queuedTransitions.filter(t => !t.synced)
    await saveQueuedTransitions(unsynced)
  }

  return {
    queuedTransitions,
    isOnline,
    syncing,
    queueTransition,
    syncQueuedTransitions,
    clearSyncedTransitions,
    unsyncedCount: queuedTransitions.filter(t => !t.synced).length
  }
}

