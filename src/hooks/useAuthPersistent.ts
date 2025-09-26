import { useState, useEffect } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase, db } from '@/lib/supabase'
import { useCache } from '@/contexts/CacheContext'
import type { Profile } from '@/types'

export function useAuthPersistent() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(() => {
    // Initialize with cached profile data immediately
    const stored = localStorage.getItem('profile')
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch (error) {
        console.error('Error parsing stored profile:', error)
      }
    }
    return null
  })
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<Session | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const { getCache, setCache, isCached } = useCache()

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        loadProfile(session.user.id)
      } else {
        setLoading(false)
      }
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_, session) => {
      // Only process if the session actually changed
      if (session?.user?.id !== user?.id) {
        setSession(session)
        setUser(session?.user ?? null)
        
        if (session?.user) {
          await loadProfile(session.user.id)
        } else {
          // Clear profile but keep other cached data
          setProfile(null)
          setLoading(false)
        }
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const loadProfile = async (userId: string) => {
    // Check if we already have this user's profile cached
    const cacheKey = `profile_${userId}`
    if (isCached(cacheKey)) {
      const cachedProfile = getCache(cacheKey)
      setProfile(cachedProfile)
      setLoading(false)
      return
    }

    // Prevent multiple simultaneous profile loads
    if (profileLoading) {
      return
    }
    
    try {
      setProfileLoading(true)
      
      // Add timeout to prevent hanging
      const profilePromise = db.getProfile(userId)
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Profile loading timeout after 5 seconds')), 5000)
      )
      
      const profileData = await Promise.race([profilePromise, timeoutPromise]) as any
      setProfile(profileData)
      
      // Cache the profile data
      setCache(cacheKey, profileData)
    } catch (error) {
      console.error('Error loading profile:', error)
      // Create a fallback profile if database is unreachable
      const fallbackProfile: Profile = {
        id: userId,
        role: 'default',
        display_name: 'User',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      setProfile(fallbackProfile)
      setCache(cacheKey, fallbackProfile)
    } finally {
      setProfileLoading(false)
      setLoading(false)
    }
  }

  const signUp = async (email: string, password: string, displayName?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: displayName ? { display_name: displayName } : undefined
      }
    })
    return { data, error }
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  }

  return {
    user,
    profile,
    loading,
    session,
    signUp,
    signIn,
    signOut
  }
}
