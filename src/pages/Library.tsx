import { useState, useEffect, useMemo } from 'react'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { Button } from '@/components/Button'
import { Card, CardContent } from '@/components/Card'
import { RitualCard } from '@/components/RitualCard'
import { LIBRARY_RITUALS } from '@/data/rituals'
import { db } from '@/lib/supabase'
import { Heart, Search, Filter, Star } from 'lucide-react'
import type { Ritual, RitualKind, RitualCategory, RoleFilter } from '@/types'

// LocalStorage helpers for favorites (until we migrate to DB)
const FAVORITES_KEY = 'workcue_favorite_rituals'

function getFavoritesFromStorage(): Set<string> {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY)
    return stored ? new Set(JSON.parse(stored)) : new Set()
  } catch {
    return new Set()
  }
}

function saveFavoritesToStorage(favorites: Set<string>) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(favorites)))
  } catch (err) {
    console.error('Error saving favorites:', err)
  }
}

const CATEGORIES: RitualCategory[] = [
  'Breathing',
  'Body Awareness',
  'Visualization',
  'Affirmations',
  'Gratitude',
  'Movement',
  'Intention Setting',
  'Reflection'
]

const ITEMS_PER_PAGE = 12

export function Library() {
  const { user, profile } = useInstantAuth()
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => getFavoritesFromStorage())
  const [error, setError] = useState<string | null>(null)
  
  // Filters
  const [kind, setKind] = useState<RitualKind | 'all'>('all')
  const [category, setCategory] = useState<RitualCategory | 'all'>('all')
  const [roleFilter, setRoleFilter] = useState<RoleFilter | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)

  // Filter rituals based on current filters
  const filteredRituals = useMemo(() => {
    let filtered = [...LIBRARY_RITUALS]
    
    // Filter by kind
    if (kind !== 'all') {
      filtered = filtered.filter(r => r.kind === kind)
    }
    
    // Filter by category
    if (category !== 'all') {
      filtered = filtered.filter(r => r.category === category)
    }
    
    // Filter by role
    if (roleFilter !== 'all') {
      filtered = filtered.filter(r => 
        r.role_filter?.includes(roleFilter)
      )
    }
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(r =>
        r.title.toLowerCase().includes(query) ||
        r.instructions.toLowerCase().includes(query) ||
        r.tags?.some(tag => tag.toLowerCase().includes(query))
      )
    }
    
    // Filter favorites only
    if (showFavoritesOnly) {
      filtered = filtered.filter(r => favoriteIds.has(r.id))
    }
    
    // Sort: favorites first, then by usage count, then by title
    filtered.sort((a, b) => {
      const aIsFavorite = favoriteIds.has(a.id)
      const bIsFavorite = favoriteIds.has(b.id)
      if (aIsFavorite && !bIsFavorite) return -1
      if (!aIsFavorite && bIsFavorite) return 1
      return (b.usage_count || 0) - (a.usage_count || 0) || a.title.localeCompare(b.title)
    })
    
    return filtered
  }, [kind, category, roleFilter, searchQuery, showFavoritesOnly, favoriteIds])

  const toggleFavorite = (ritualId: string) => {
    const isFavorite = favoriteIds.has(ritualId)
    const newFavorites = new Set(favoriteIds)
    
    if (isFavorite) {
      newFavorites.delete(ritualId)
    } else {
      newFavorites.add(ritualId)
    }
    
    setFavoriteIds(newFavorites)
    saveFavoritesToStorage(newFavorites)
  }

  const handleEditRitual = async (ritual: Ritual) => {
    if (!user) return
    
    // For hardcoded rituals, we'll create a copy in localStorage/user's rituals
    // This will be handled by the Rituals page when we integrate
    return ritual
  }

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [kind, category, roleFilter, searchQuery, showFavoritesOnly])

  // Pagination
  const paginatedRituals = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE
    const end = start + ITEMS_PER_PAGE
    return filteredRituals.slice(start, end)
  }, [filteredRituals, currentPage])

  const totalPages = Math.ceil(filteredRituals.length / ITEMS_PER_PAGE)

  // Group by category for display
  const ritualsByCategory = useMemo(() => {
    const grouped: Record<string, Ritual[]> = {}
    paginatedRituals.forEach(ritual => {
      const cat = ritual.category || 'Uncategorized'
      if (!grouped[cat]) grouped[cat] = []
      grouped[cat].push(ritual)
    })
    return grouped
  }, [paginatedRituals])


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-navy py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Transition Library</h1>
          <p className="text-gray-700 dark:text-slate-100/80">Browse and discover mindfulness transitions for nurses and nursing students</p>
        </div>

        {/* Filters */}
        <Card className="mb-6 border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30">
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-100/60 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search transitions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-dark-section border border-cyan-300/20 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder:text-slate-400"
                />
              </div>

              {/* Filter Row */}
              <div className="flex flex-wrap gap-4">
                {/* Kind Filter */}
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-100/60" />
                  <select
                    value={kind}
                    onChange={(e) => setKind(e.target.value as RitualKind | 'all')}
                    className="px-3 py-1 bg-dark-section border border-cyan-300/20 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  >
                    <option value="all">All Types</option>
                    <option value="enter">Enter Transitions</option>
                    <option value="exit">Exit Transitions</option>
                  </select>
                </div>

                {/* Category Filter */}
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as RitualCategory | 'all')}
                  className="px-3 py-1 bg-dark-section border border-cyan-300/20 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                >
                  <option value="all">All Categories</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>

                {/* Role Filter */}
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as RoleFilter | 'all')}
                  className="px-3 py-1 bg-dark-section border border-cyan-300/20 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                >
                  <option value="all">All Roles</option>
                  <option value="student">Students</option>
                  <option value="nurse">Nurses</option>
                </select>

                {/* Favorites Toggle */}
                {user && (
                  <button
                    onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                    className={`flex items-center gap-2 px-3 py-1 rounded-lg border transition-colors ${
                      showFavoritesOnly
                        ? 'bg-cyan-400/20 border-cyan-300/40 text-cyan-300'
                        : 'bg-dark-section border-cyan-300/20 text-slate-100/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${showFavoritesOnly ? 'fill-cyan-300 text-cyan-300' : 'text-slate-100/60'}`} />
                    Favorites Only
                  </button>
                )}
              </div>

              {/* Active Filters Display */}
              {(kind !== 'all' || category !== 'all' || roleFilter !== 'all' || searchQuery || showFavoritesOnly) && (
                <div className="flex flex-wrap gap-2">
                  <span className="text-sm text-slate-100/80">Active filters:</span>
                  {kind !== 'all' && (
                    <span className="px-2 py-1 bg-cyan-400/20 text-cyan-300 rounded text-sm border border-cyan-300/20">
                      {kind === 'enter' ? 'Enter' : 'Exit'}
                    </span>
                  )}
                  {category !== 'all' && (
                    <span className="px-2 py-1 bg-cyan-400/20 text-cyan-300 rounded text-sm border border-cyan-300/20">
                      {category}
                    </span>
                  )}
                  {roleFilter !== 'all' && (
                    <span className="px-2 py-1 bg-cyan-400/20 text-cyan-300 rounded text-sm border border-cyan-300/20">
                      {roleFilter}
                    </span>
                  )}
                  {searchQuery && (
                    <span className="px-2 py-1 bg-cyan-400/20 text-cyan-300 rounded text-sm border border-cyan-300/20">
                      "{searchQuery}"
                    </span>
                  )}
                  {showFavoritesOnly && (
                    <span className="px-2 py-1 bg-cyan-400/20 text-cyan-300 rounded text-sm border border-cyan-300/20">
                      Favorites
                    </span>
                  )}
                  <button
                    onClick={() => {
                      setKind('all')
                      setCategory('all')
                      setRoleFilter('all')
                      setSearchQuery('')
                      setShowFavoritesOnly(false)
                    }}
                    className="text-sm text-red-400 hover:text-red-300 underline"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results Count */}
        <div className="mb-4 text-sm text-gray-700 dark:text-slate-100/80">
          Showing {paginatedRituals.length} of {filteredRituals.length} transitions
        </div>

        {/* Error State */}
        {error && (
          <Card className="mb-6 border-red-400/30 bg-red-400/10 backdrop-blur-lg">
            <CardContent className="p-4">
              <div className="text-red-300">{error}</div>
            </CardContent>
          </Card>
        )}

        {/* Rituals Grid - Grouped by Category */}
        {paginatedRituals.length === 0 ? (
          <Card className="border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30">
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4 text-slate-100/40">📚</div>
              <h3 className="text-xl font-semibold text-white mb-2">
                No transitions found
              </h3>
              <p className="text-slate-100/60 mb-6">
                Try adjusting your filters or search query
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {Object.entries(ritualsByCategory).map(([cat, catRituals]) => (
              <div key={cat}>
                <h2 className="text-2xl font-semibold text-cyan-600 dark:text-cyan-300 mb-4">{cat}</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {catRituals.map((ritual) => (
                    <Card key={ritual.id} className="relative border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30">
                      <CardContent className="p-4">
                        {/* Favorite Button */}
                        {user && (
                          <button
                            onClick={() => toggleFavorite(ritual.id)}
                            className="absolute top-4 right-4 z-10 p-2 hover:bg-white/10 rounded-full transition-colors"
                            aria-label={favoriteIds.has(ritual.id) ? 'Remove from favorites' : 'Add to favorites'}
                          >
                            <Heart
                              className={`w-5 h-5 ${
                                favoriteIds.has(ritual.id)
                                  ? 'fill-red-400 text-red-400'
                                  : 'text-slate-100/60 hover:text-red-400'
                              } transition-colors`}
                            />
                          </button>
                        )}
                        
                        <RitualCard
                          ritual={ritual}
                          onSetAsDefault={async () => {
                            if (user) {
                              try {
                                await db.setPreferredRitual(ritual.kind, ritual.id)
                              } catch (err) {
                                console.error('Error setting preferred ritual:', err)
                              }
                            }
                          }}
                          isPreferred={false}
                          className="border-0 shadow-none"
                        />
                        
                        {/* Usage Count */}
                        {ritual.usage_count !== undefined && ritual.usage_count > 0 && (
                          <div className="mt-2 text-xs text-slate-100/60">
                            Used {ritual.usage_count} time{ritual.usage_count !== 1 ? 's' : ''}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            
            <span className="text-sm text-slate-100/80">
              Page {currentPage} of {totalPages}
            </span>
            
            <Button
              variant="outline"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

