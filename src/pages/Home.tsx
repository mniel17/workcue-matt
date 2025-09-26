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
      <div className="h-[calc(100vh-4rem)] bg-gray-50 flex flex-col">
        <div className="max-w-md mx-auto px-4 py-8 flex-1 flex flex-col justify-center">
          <div className="text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Unable to Load Rituals
            </h2>
            <p className="text-gray-600 mb-6">
              {error}
            </p>
            <p className="text-sm text-gray-500">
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
    // Automatically start the ritual when selected
    console.log('Ritual started:', ritual.title)
  }

  const handleRitualStart = () => {
    console.log('Ritual started:', selectedRitual?.title)
  }

  const handleRitualComplete = async () => {
    if (!user || !selectedRitual) return

    try {
      await queueTransition({
        user_id: user.id,
        ritual_id: selectedRitual.id,
        kind: selectedKind!,
        completed_at: new Date().toISOString()
      })
      console.log('Transition logged successfully')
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
      <div className="h-[calc(100vh-4rem)] bg-gray-50 flex flex-col">
        <div className="max-w-md mx-auto px-4 py-8 flex-1 flex flex-col justify-center">
          <div className="mb-6">
            <Button onClick={handleBack} variant="ghost" className="mb-4">
              ← Back to Home
            </Button>
            <h1 className="text-2xl font-bold text-gray-900 text-center">
              {selectedKind === 'enter' ? 'Enter Mode' : 'Exit Mode'}
            </h1>
          </div>
          
          <RitualCard
            ritual={selectedRitual}
            onStart={handleRitualStart}
            onComplete={handleRitualComplete}
            onSetAsDefault={handleSetAsDefault}
            isPreferred={selectedRitual?.id === getPreferredRitual(selectedKind, profile)?.id}
            autoStart={true}
          />
        </div>
      </div>
    )
  }

  if (selectedKind && !selectedRitual) {
    const sortedRituals = getSortedRituals(selectedKind)
    
    return (
      <div className="h-[calc(100vh-4rem)] bg-gray-50 flex flex-col">
        <div className="max-w-md mx-auto px-4 py-8 flex-1 flex flex-col justify-center">
          <div className="mb-6">
            <Button onClick={handleBack} variant="ghost" className="mb-4">
              ← Back to Home
            </Button>
            <h1 className="text-2xl font-bold text-gray-900 text-center">
              Choose Your {selectedKind === 'enter' ? 'Enter' : 'Exit'} Ritual
            </h1>
            <p className="text-gray-600 text-center mt-2">
              Select a ritual to begin your transition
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
    <div className="h-[calc(100vh-4rem)] bg-gray-50 flex flex-col">
      <div className="max-w-md mx-auto px-4 py-8 flex-1 flex flex-col justify-center">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            WorkCue
          </h1>
        </div>

        <div className="space-y-6">
          {/* Enter Mode */}
          <Card className="cursor-pointer hover:shadow-lg transition-all duration-200 active:scale-[0.98] min-h-[120px] flex items-center" onClick={() => handleModeSelect('enter')}>
            <CardContent className="text-center py-8 w-full">
              <h2 className="text-2xl font-bold text-green-600 mb-2">
                Enter Mode
              </h2>
              <p className="text-gray-600 mb-4">
                Prepare yourself for your shift with intention and focus.
              </p>
              <div className="text-sm text-gray-500">
                {enterRituals.length > 0 
                  ? `${enterRituals.length} ritual${enterRituals.length !== 1 ? 's' : ''} available`
                  : 'Loading rituals...'
                }
              </div>
            </CardContent>
          </Card>

          {/* Exit Mode */}
          <Card className="cursor-pointer hover:shadow-lg transition-all duration-200 active:scale-[0.98] min-h-[120px] flex items-center" onClick={() => handleModeSelect('exit')}>
            <CardContent className="text-center py-8 w-full">
              <h2 className="text-2xl font-bold text-orange-600 mb-2">
                Exit Mode
              </h2>
              <p className="text-gray-600 mb-4">
                Decompress and transition out of your professional role.
              </p>
              <div className="text-sm text-gray-500">
                {exitRituals.length > 0 
                  ? `${exitRituals.length} ritual${exitRituals.length !== 1 ? 's' : ''} available`
                  : 'Loading rituals...'
                }
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Tap a mode above to begin your transition ritual
          </p>
        </div>
      </div>
    </div>
  )
}
