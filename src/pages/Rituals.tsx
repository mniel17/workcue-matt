import { useState, useEffect } from 'react'
import { useInstantRituals } from '@/hooks/useInstantRituals'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { Button } from '@/components/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { RitualCard } from '@/components/RitualCard'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { db } from '@/lib/supabase'
import type { Ritual, RitualKind, Profile } from '@/types'

export function Rituals() {
  const { user } = useInstantAuth()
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

  const handleEdit = (ritual: Ritual) => {
    setEditingRitual(ritual)
    setFormData({
      kind: ritual.kind,
      title: ritual.title,
      instructions: ritual.instructions,
      duration_seconds: ritual.duration_seconds?.toString() || ''
    })
    setShowForm(true)
  }

  const handleDelete = (id: string, title: string) => {
    setRitualToDelete({ id, title })
    setShowDeleteConfirm(true)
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
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <p className="text-red-600">Error loading rituals: {error}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">All Rituals</h1>
          <p className="text-gray-600">Manage your enter and exit rituals</p>
        </div>

        {/* Create/Edit Form */}
        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>
                {editingRitual ? 'Edit Ritual' : 'Create New Ritual'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Type
                  </label>
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, kind: 'enter' })}
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                        formData.kind === 'enter'
                          ? 'bg-white text-green-600 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Enter Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, kind: 'exit' })}
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                        formData.kind === 'exit'
                          ? 'bg-white text-orange-600 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Exit Mode
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g., 60-second Breath + Intention"
                  />
                </div>

                <div>
                  <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-2">
                    Instructions
                  </label>
                  <textarea
                    id="instructions"
                    required
                    rows={4}
                    value={formData.instructions}
                    onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Describe the steps for this ritual..."
                  />
                </div>

                <div>
                  <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (seconds) - Default: 60
                  </label>
                  <input
                    id="duration"
                    type="number"
                    min="1"
                    value={formData.duration_seconds}
                    onChange={(e) => setFormData({ ...formData, duration_seconds: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g., 60"
                  />
                </div>

                <div className="flex space-x-4">
                  <Button type="submit" variant="primary">
                    {editingRitual ? 'Update Ritual' : 'Create Ritual'}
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
              + Create New Ritual
            </Button>
          </div>
        )}

        {/* Enter Rituals */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Enter Rituals</h2>
          {enterRituals.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <div className="text-6xl mb-4 text-gray-300">•</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  No enter rituals available
                </h3>
                <p className="text-gray-500 mb-6">
                  Create your first enter ritual to start your day with intention.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {enterRituals.map((ritual: Ritual) => (
                <div key={ritual.id} className="relative">
                  <RitualCard 
                    ritual={ritual}
                    onSetAsDefault={handleSetAsDefault}
                    isPreferred={ritual.id === getPreferredRitual(ritual.kind, profile)?.id}
                  />
                  {!ritual.is_default && (
                    <div className="absolute top-4 right-4 flex space-x-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(ritual)}
                        className="bg-white/80 hover:bg-white"
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(ritual.id, ritual.title)}
                        className="bg-white/80 hover:bg-white text-red-600 hover:text-red-700"
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Exit Rituals */}
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Exit Rituals</h2>
          {exitRituals.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <div className="text-6xl mb-4 text-gray-300">•</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  No exit rituals available
                </h3>
                <p className="text-gray-500 mb-6">
                  Create your first exit ritual to end your day mindfully.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {exitRituals.map((ritual: Ritual) => (
                <div key={ritual.id} className="relative">
                  <RitualCard 
                    ritual={ritual}
                    onSetAsDefault={handleSetAsDefault}
                    isPreferred={ritual.id === getPreferredRitual(ritual.kind, profile)?.id}
                  />
                  {!ritual.is_default && (
                    <div className="absolute top-4 right-4 flex space-x-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(ritual)}
                        className="bg-white/80 hover:bg-white"
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(ritual.id, ritual.title)}
                        className="bg-white/80 hover:bg-white text-red-600 hover:text-red-700"
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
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
