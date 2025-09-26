import { createContext, useContext, useState, useCallback, ReactNode } from 'react'

interface CacheContextType {
  cache: Map<string, any>
  setCache: (key: string, data: any) => void
  getCache: (key: string) => any
  clearCache: (key?: string) => void
  isCached: (key: string) => boolean
}

const CacheContext = createContext<CacheContextType | undefined>(undefined)

export function CacheProvider({ children }: { children: ReactNode }) {
  const [cache, setCacheState] = useState<Map<string, any>>(new Map())

  const setCache = useCallback((key: string, data: any) => {
    setCacheState(prev => new Map(prev.set(key, data)))
  }, [])

  const getCache = useCallback((key: string) => {
    return cache.get(key)
  }, [cache])

  const clearCache = useCallback((key?: string) => {
    if (key) {
      setCacheState(prev => {
        const newCache = new Map(prev)
        newCache.delete(key)
        return newCache
      })
    } else {
      setCacheState(new Map())
    }
  }, [])

  const isCached = useCallback((key: string) => {
    return cache.has(key)
  }, [cache])

  return (
    <CacheContext.Provider value={{
      cache,
      setCache,
      getCache,
      clearCache,
      isCached
    }}>
      {children}
    </CacheContext.Provider>
  )
}

export function useCache() {
  const context = useContext(CacheContext)
  if (context === undefined) {
    throw new Error('useCache must be used within a CacheProvider')
  }
  return context
}
