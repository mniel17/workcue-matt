import { useState, useEffect } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { instantCache, cacheKeys } from '@/lib/instantCache'
import type { Profile } from '@/types'

export function useInstantAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(() => {
    // Initialize with cached profile data immediately from localStorage
    const stored = localStorage.getItem('profile')
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch (error) {
        console.error('Error parsing stored profile:', error)
        localStorage.removeItem('profile')
      }
    }
    return null
  })
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<Session | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)

  const loadProfile = async (userId: string, userEmail?: string, retryCount = 0) => {
    // Prevent multiple simultaneous profile loads
    if (profileLoading) {
      return
    }

    // Check cache first
    const cachedProfile = instantCache.get<Profile>(cacheKeys.profile(userId))
    if (cachedProfile) {
      setProfile(cachedProfile)
      setLoading(false)
      return
    }

    try {
      setProfileLoading(true)
      
      // Add timeout to prevent hanging
      const profilePromise = supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Profile loading timeout after 10 seconds')), 10000)
      )
      
      const { data: profileData, error } = await Promise.race([profilePromise, timeoutPromise]) as any

      if (error) {
        console.error('[Auth] Profile loading error:', error)
        throw error
      }

      console.debug('[Auth] Profile loaded successfully:', profileData)
      setProfile(profileData)
      instantCache.set(cacheKeys.profile(userId), profileData)
      
      // Persist to localStorage for offline access
      localStorage.setItem('profile', JSON.stringify(profileData))
      
      setLoading(false)
    } catch (error) {
      console.error('Error loading profile:', error)
      
      // Retry logic with exponential backoff (max 3 retries)
      if (retryCount < 3) {
        const delay = Math.pow(2, retryCount) * 1000 // 1s, 2s, 4s
        console.log(`Retrying profile load in ${delay}ms (attempt ${retryCount + 1}/3)`)
        setTimeout(() => {
          loadProfile(userId, userEmail, retryCount + 1)
        }, delay)
        return
      }
      
      // Create fallback profile after all retries failed
      const fallbackProfile: Profile = {
        id: userId,
        role: 'default',
        display_name: userEmail?.split('@')[0] || 'User',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      setProfile(fallbackProfile)
      instantCache.set(cacheKeys.profile(userId), fallbackProfile)
      
      // Persist fallback profile to localStorage
      localStorage.setItem('profile', JSON.stringify(fallbackProfile))
      
      setLoading(false)
    } finally {
      setProfileLoading(false)
    }
  }

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        loadProfile(session.user.id, session.user.email)
      } else {
        // If no session but we have a cached profile, clear it
        if (profile) {
          setProfile(null)
          localStorage.removeItem('profile')
        }
        setLoading(false)
      }
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session?.user?.id)
      
      setSession(session)
      setUser(session?.user ?? null)
      
      if (session?.user) {
        await loadProfile(session.user.id, session.user.email)
      } else {
        // Clear profile and cache on sign out
        setProfile(null)
        instantCache.clear()
        localStorage.removeItem('profile')
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string, displayName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    })
    return { data, error }
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    // Clear all persistent data
    instantCache.clear()
    localStorage.removeItem('profile')
    setProfile(null)
    setUser(null)
    setSession(null)
    return { error }
  }

  return {
    user,
    profile,
    loading,
    session,
    refreshProfile: async () => {
      if (!user) return
      // Bust cache and reload
      instantCache.delete(cacheKeys.profile(user.id))
      localStorage.removeItem('profile')
      await loadProfile(user.id, user.email)
    },
    signUp,
    signIn,
    signOut
  }
}
