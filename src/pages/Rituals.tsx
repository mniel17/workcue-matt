import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useInstantRituals } from '@/hooks/useInstantRituals'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { useOnlineQueue } from '@/hooks/useOnlineQueue'
import { Button } from '@/components/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { RitualCard } from '@/components/RitualCard'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { db } from '@/lib/supabase'
import type { Ritual, RitualKind, Profile } from '@/types'

export function Rituals() {
  const { user } = useInstantAuth()
  const { queueTransition } = useOnlineQueue(user?.id)
  const [searchParams] = useSearchParams()
  const { 
    error, 
    createRitual, 
    updateRitual, 
    deleteRitual,
    rituals,
    getPreferredRitual
  } = useInstantRituals()
  
  const [showForm, setShowForm] = useState(false)
  const [editingRitual, setEditingRitual] = useState<Ritual | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [ritualToDelete, setRitualToDelete] = useState<{ id: string; title: string } | null>(null)
  const [autoStartRitual, setAutoStartRitual] = useState<Ritual | null>(null)
  const [formData, setFormData] = useState({
    kind: 'enter' as RitualKind,
    title: '',
    instructions: '',
    duration_seconds: '60'
  })

  // Load user profile
  useEffect(() => {
    if (user) {
      db.getProfile(user.id)
        .then(setProfile)
        .catch(console.error)
    }
  }, [user])

  // Handle auto-start ritual from notification
  useEffect(() => {
    const startRitualId = searchParams.get('start')
    if (startRitualId && rituals.length > 0) {
      const ritual = rituals.find(r => r.id === startRitualId)
      if (ritual) {
        setAutoStartRitual(ritual)
        // Clear the URL parameter
        const newUrl = new URL(window.location.href)
        newUrl.searchParams.delete('start')
        window.history.replaceState({}, '', newUrl.toString())
      }
    }
  }, [searchParams, rituals])

  const getSortedRitualsByKind = (kind: RitualKind) => {
    const kindRituals = rituals.filter(ritual => ritual.kind === kind)
    const preferredRitual = getPreferredRitual(kind, profile)
    
    if (!preferredRitual) {
      return kindRituals
    }
    
    // Sort with preferred ritual first, then others
    return [
      preferredRitual,
      ...kindRituals.filter(ritual => ritual.id !== preferredRitual.id)
    ]
  }

  const enterRituals = getSortedRitualsByKind('enter')
  const exitRituals = getSortedRitualsByKind('exit')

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) return

    const ritualData = {
      owner_id: user.id,
      kind: formData.kind,
      title: formData.title,
      instructions: formData.instructions,
      duration_seconds: parseInt(formData.duration_seconds) || 60,
      is_default: false
    }

    try {
      if (editingRitual) {
        await updateRitual(editingRitual.id, ritualData)
      } else {
        await createRitual(ritualData)
      }
      
      setShowForm(false)
      setEditingRitual(null)
      setFormData({
        kind: 'enter',
        title: '',
        instructions: '',
        duration_seconds: '60'
      })
    } catch (error) {
      console.error('Error saving ritual:', error)
    }
  }


  const handleUpdateRitual = async (id: string, data: Partial<Ritual>) => {
    try {
      await updateRitual(id, data)
    } catch (error) {
      console.error('Error updating ritual:', error)
    }
  }

  const handleDeleteRitual = async (id: string) => {
    try {
      await deleteRitual(id)
    } catch (error) {
      console.error('Error deleting ritual:', error)
    }
  }

  const handleRitualComplete = async (ritual: Ritual) => {
    console.debug('[Rituals] handleRitualComplete called for:', ritual.title)
    
    if (!user) {
      console.error('[Rituals] No user available')
      return
    }

    const transitionData = {
      user_id: user.id,
      ritual_id: ritual.id,
      kind: ritual.kind,
      completed_at: new Date().toISOString()
    }

    console.debug('[Rituals] About to queue transition:', transitionData)

    try {
      const result = await queueTransition(transitionData)
      console.debug('[Rituals] queueTransition result:', result)
      console.log('Ritual completed successfully:', ritual.title)
    } catch (error) {
      console.error('Error logging ritual completion:', error)
    }
  }


  const confirmDelete = async () => {
    if (ritualToDelete) {
      await deleteRitual(ritualToDelete.id)
      setShowDeleteConfirm(false)
      setRitualToDelete(null)
    }
  }

  const cancelDelete = () => {
    setShowDeleteConfirm(false)
    setRitualToDelete(null)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingRitual(null)
    setFormData({
      kind: 'enter',
      title: '',
      instructions: '',
      duration_seconds: '60'
    })
  }

  // No loading states - data loads instantly from cache

  if (error) {
    return (
      <div className="min-h-screen bg-dark-navy py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <p className="text-red-400">Error loading rituals: {error}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-navy py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Guided Transitions</h1>
          <p className="text-gray-700 dark:text-slate-100/80">Manage your Enter and Exit transitions</p>
        </div>

        {/* Create/Edit Form */}
        {showForm && (
          <Card className="mb-8 border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30">
            <CardHeader>
              <CardTitle className="text-white">
                {editingRitual ? 'Edit Guided Transition' : 'Create Guided Transition'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-white mb-3">
                    Type
                  </label>
                  <div className="flex bg-dark-section rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, kind: 'enter' })}
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                        formData.kind === 'enter'
                          ? 'bg-cyan-400 text-[#041128] shadow-sm'
                          : 'text-slate-100/80 hover:text-white'
                      }`}
                    >
                      Enter Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, kind: 'exit' })}
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                        formData.kind === 'exit'
                          ? 'bg-cyan-400 text-[#041128] shadow-sm'
                          : 'text-slate-100/80 hover:text-white'
                      }`}
                    >
                      Exit Mode
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-white mb-2">
                    Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-dark-section border border-cyan-300/20 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder:text-slate-400"
                    placeholder="e.g., 60-second Breath + Intention (Enter)"
                  />
                </div>

                <div>
                  <label htmlFor="instructions" className="block text-sm font-medium text-white mb-2">
                    Instructions
                  </label>
                  <textarea
                    id="instructions"
                    required
                    rows={4}
                    value={formData.instructions}
                    onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                    className="w-full px-3 py-2 bg-dark-section border border-cyan-300/20 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder:text-slate-400"
                    placeholder="Describe the steps for this transition..."
                  />
                </div>

                <div>
                  <label htmlFor="duration" className="block text-sm font-medium text-white mb-2">
                    Duration (seconds)
                  </label>
                  <input
                    id="duration"
                    type="number"
                    min="1"
                    value={formData.duration_seconds}
                    onChange={(e) => {
                      const value = e.target.value
                      const cappedValue = value === '' ? '' : Math.min(parseInt(value) || 1, 300).toString()
                      setFormData({ ...formData, duration_seconds: cappedValue })
                    }}
                    className="w-full px-3 py-2 bg-dark-section border border-cyan-300/20 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder:text-slate-400"
                    placeholder="e.g., 60 (seconds)"
                  />
                </div>

                <div className="flex space-x-4">
                  <Button type="submit" variant="primary">
                    {editingRitual ? 'Update Transition' : 'Create Transition'}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCancel}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Add New Button */}
        {!showForm && (
          <div className="mb-8">
            <Button onClick={() => setShowForm(true)} variant="primary">
              + Create Guided Transition
            </Button>
          </div>
        )}

        {/* Enter Rituals */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Enter Transitions</h2>
          {enterRituals.length === 0 ? (
            <Card className="border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30">
              <CardContent className="text-center py-12">
                <div className="text-6xl mb-4 text-slate-100/40">•</div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  No enter rituals available
                </h3>
                <p className="text-slate-100/60 mb-6">
                  Create your first Enter transition to start your day with intention.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {enterRituals.map((ritual: Ritual) => (
                <RitualCard 
                  key={ritual.id}
                  ritual={ritual}
                  onComplete={() => handleRitualComplete(ritual)}
                  onSetAsDefault={handleSetAsDefault}
                  onUpdate={handleUpdateRitual}
                  onDelete={handleDeleteRitual}
                  isPreferred={ritual.id === getPreferredRitual(ritual.kind, profile)?.id}
                  autoStart={autoStartRitual?.id === ritual.id}
                  isEditable={!ritual.is_default}
                  context="rituals"
                />
              ))}
            </div>
          )}
        </div>

        {/* Exit Rituals */}
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Exit Transitions</h2>
          {exitRituals.length === 0 ? (
            <Card className="border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30">
              <CardContent className="text-center py-12">
                <div className="text-6xl mb-4 text-slate-100/40">•</div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  No exit rituals available
                </h3>
                <p className="text-slate-100/60 mb-6">
                  Create your first Exit transition to end your day mindfully.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {exitRituals.map((ritual: Ritual) => (
                <RitualCard 
                  key={ritual.id}
                  ritual={ritual}
                  onComplete={() => handleRitualComplete(ritual)}
                  onSetAsDefault={handleSetAsDefault}
                  onUpdate={handleUpdateRitual}
                  onDelete={handleDeleteRitual}
                  isPreferred={ritual.id === getPreferredRitual(ritual.kind, profile)?.id}
                  autoStart={autoStartRitual?.id === ritual.id}
                  isEditable={!ritual.is_default}
                  context="rituals"
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Ritual"
        message={`Are you sure you want to delete "${ritualToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        variant="danger"
      />
    </div>
  )
}
