import { useState, useEffect } from 'react'
import { useInstantRituals } from '@/hooks/useInstantRituals'
import { useOnlineQueue } from '@/hooks/useOnlineQueue'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { RitualCard } from '@/components/RitualCard'
import { Card, CardContent } from '@/components/Card'
import { Button } from '@/components/Button'
import { db } from '@/lib/supabase'
import type { RitualKind, Profile } from '@/types'

export function Home() {
  const { user } = useInstantAuth()
  const { getRitualsByKind, getPreferredRitual, error } = useInstantRituals()
  const { queueTransition } = useOnlineQueue(user?.id)
  const [selectedKind, setSelectedKind] = useState<RitualKind | null>(null)
  const [selectedRitual, setSelectedRitual] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)

  // Load user profile
  useEffect(() => {
    if (user) {
      db.getProfile(user.id)
        .then(setProfile)
        .catch(console.error)
    }
  }, [user])

  const enterRituals = getRitualsByKind('enter')
  const exitRituals = getRitualsByKind('exit')

  const getSortedRituals = (kind: RitualKind) => {
    const rituals = kind === 'enter' ? enterRituals : exitRituals
    const preferredRitual = getPreferredRitual(kind, profile)
    
    if (!preferredRitual) {
      return rituals
    }
    
    // Sort with preferred ritual first, then others
    return [
      preferredRitual,
      ...rituals.filter(ritual => ritual.id !== preferredRitual.id)
    ]
  }


  // No loading states - data loads instantly from cache

  // Show error state
  if (error) {
    return (
      <div className="h-[calc(100vh-4rem)] bg-gray-50 dark:bg-dark-navy flex flex-col">
        <div className="max-w-md mx-auto px-4 py-8 flex-1 flex flex-col justify-center">
          <div className="text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Unable to Load Rituals
            </h2>
            <p className="text-gray-700 dark:text-slate-100/80 mb-6">
              {error}
            </p>
            <p className="text-sm text-gray-600 dark:text-slate-100/60">
              Please screenshot this and share it with support.
            </p>
          </div>
        </div>
      </div>
    )
  }


  const handleModeSelect = (kind: RitualKind) => {
    setSelectedKind(kind)
    setSelectedRitual(null) // Clear selected ritual to show all rituals
  }

  const handleRitualSelect = (ritual: any) => {
    setSelectedRitual(ritual)
    // Automatically start the transition when selected
    console.log('Ritual started:', ritual.title)
  }

  const handleRitualStart = () => {
    console.log('Transition started:', selectedRitual?.title)
  }

  const handleRitualComplete = async () => {
    console.debug('[Home] handleTransitionComplete called')
    
    if (!user || !selectedRitual) {
      console.error('[Home] Missing user or selectedRitual:', { user: !!user, selectedRitual: !!selectedRitual })
      return
    }

    const transitionData = {
      user_id: user.id,
      ritual_id: selectedRitual.id,
      kind: selectedKind!,
      completed_at: new Date().toISOString()
    }

    console.debug('[Home] About to queue transition record:', transitionData)

    try {
      const result = await queueTransition(transitionData)
      console.debug('[Home] queueTransition result:', result)
      console.log('Transition completed and logged successfully')
      
      // Auto-return to home after a short delay
      setTimeout(() => {
        setSelectedKind(null)
        setSelectedRitual(null)
      }, 100)
    } catch (error) {
      console.error('Error logging transition:', error)
    }
  }

  const handleBack = () => {
    setSelectedKind(null)
    setSelectedRitual(null)
  }

  const handleSetAsDefault = async () => {
    // Reload profile to get updated preferences
    if (user) {
      try {
        const updatedProfile = await db.getProfile(user.id)
        setProfile(updatedProfile)
      } catch (error) {
        console.error('Error reloading profile:', error)
      }
    }
  }

  if (selectedKind && selectedRitual) {
    return (
      <div className="h-[calc(100vh-4rem)] bg-gray-50 dark:bg-dark-navy flex flex-col">
        <div className="max-w-md mx-auto px-4 py-8 flex-1 flex flex-col justify-center">
          <div className="mb-6">
            <Button onClick={handleBack} variant="ghost" className="mb-4 text-gray-700 dark:text-cyan-100/80 hover:text-cyan-600 dark:hover:text-cyan-300 hover:bg-gray-100 dark:hover:bg-white/10">
              ← Back to Home
            </Button>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white text-center">
              {selectedKind === 'enter' ? 'Enter Transition' : 'Exit Transition'}
            </h1>
          </div>
          
          <RitualCard
            ritual={selectedRitual}
            onStart={handleRitualStart}
            onComplete={handleRitualComplete}
            onSetAsDefault={handleSetAsDefault}
            isPreferred={selectedRitual?.id === getPreferredRitual(selectedKind, profile)?.id}
            autoStart={true}
            context="home"
          />
        </div>
      </div>
    )
  }

  if (selectedKind && !selectedRitual) {
    const sortedRituals = getSortedRituals(selectedKind)
    
    return (
      <div className="h-[calc(100vh-4rem)] bg-gray-50 dark:bg-dark-navy flex flex-col">
        <div className="max-w-md mx-auto px-4 py-8 flex-1 flex flex-col justify-center">
          <div className="mb-6">
            <Button onClick={handleBack} variant="ghost" className="mb-4 text-gray-700 dark:text-cyan-100/80 hover:text-cyan-600 dark:hover:text-cyan-300 hover:bg-gray-100 dark:hover:bg-white/10">
              ← Back to Home
            </Button>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white text-center">
              Choose Your {selectedKind === 'enter' ? 'Enter' : 'Exit'} Transition
            </h1>
            <p className="text-gray-700 dark:text-slate-100/80 text-center mt-2">
              Select a guided transition to begin
            </p>
          </div>
          
          <div className="space-y-4">
            {sortedRituals.map((ritual) => (
              <div key={ritual.id} className="cursor-pointer group" onClick={() => handleRitualSelect(ritual)}>
                <RitualCard
                  ritual={ritual}
                  onSetAsDefault={handleSetAsDefault}
                  isPreferred={ritual.id === getPreferredRitual(selectedKind, profile)?.id}
                  className="hover:shadow-lg transition-all duration-200 group-hover:scale-[1.02]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-4rem)] bg-gray-50 dark:bg-dark-navy flex flex-col">
      <div className="max-w-md mx-auto px-4 py-8 flex-1 flex flex-col justify-center">

        <div className="space-y-6">
          {/* Enter Transition */}
          <Card className="cursor-pointer hover:shadow-lg transition-all duration-200 active:scale-[0.98] min-h-[120px] flex items-center border border-gray-200 dark:border-cyan-200/20 bg-white dark:bg-white/10 backdrop-blur-lg shadow-lg dark:shadow-2xl dark:shadow-black/30" onClick={() => handleModeSelect('enter')}>
            <CardContent className="text-center py-8 w-full">
              <h2 className="text-2xl font-bold text-cyan-600 dark:text-cyan-300 mb-2">
                Enter Transition
              </h2>
              <p className="text-gray-700 dark:text-slate-100/80 mb-4">
                Prepare for your shift or clinical work with intention and focus.
              </p>
              <div className="text-sm text-gray-600 dark:text-slate-100/60">
                {enterRituals.length > 0 
                  ? `${enterRituals.length} ritual${enterRituals.length !== 1 ? 's' : ''} available`
                  : 'Loading rituals...'
                }
              </div>
            </CardContent>
          </Card>

          {/* Exit Transition */}
          <Card className="cursor-pointer hover:shadow-lg transition-all duration-200 active:scale-[0.98] min-h-[120px] flex items-center border border-gray-200 dark:border-cyan-200/20 bg-white dark:bg-white/10 backdrop-blur-lg shadow-lg dark:shadow-2xl dark:shadow-black/30" onClick={() => handleModeSelect('exit')}>
            <CardContent className="text-center py-8 w-full">
              <h2 className="text-2xl font-bold text-cyan-600 dark:text-cyan-300 mb-2">
                Exit Transition
              </h2>
              <p className="text-gray-700 dark:text-slate-100/80 mb-4">
                Decompress and transition out of your professional role.
              </p>
              <div className="text-sm text-gray-600 dark:text-slate-100/60">
                {exitRituals.length > 0 
                  ? `${exitRituals.length} ritual${exitRituals.length !== 1 ? 's' : ''} available`
                  : 'Loading rituals...'
                }
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
