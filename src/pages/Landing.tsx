import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Button } from '@/components/Button'
import { Card, CardContent } from '@/components/Card'
import { useInstantAuth } from '@/hooks/useInstantAuth'

export function Landing() {
  const navigate = useNavigate()
  const { user } = useInstantAuth()

  // When running as an installed PWA, open on Sign In or Home
  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    if (!isStandalone) return

    if (user) {
      navigate('/app/home', { replace: true })
    } else {
      navigate('/signin', { replace: true })
    }
  }, [user, navigate])
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100">
      {/* Navigation Bar */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold text-primary-600">
                WorkCue
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/signin">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm">
                  Sign Up
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            WorkCue
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Help nursing students manage role micro-transitions with visual cues and rituals
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardContent className="text-center py-8">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-2">Visual Cues</h3>
              <p className="text-gray-600">
                Simple card-based prompts guide you through intentional transitions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="text-center py-8">
              <div className="text-4xl mb-4">⏱️</div>
              <h3 className="text-xl font-semibold mb-2">Timed Rituals</h3>
              <p className="text-gray-600">
                Optional timers help you stay focused during breathing and mindfulness exercises
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="text-center py-8">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-semibold mb-2">PWA Ready</h3>
              <p className="text-gray-600">
                Install on your device for quick access and offline use
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How it Works */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            How it Works
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="text-left">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Choose Your Mode</h3>
                  <p className="text-gray-600">
                    Select "Enter Mode" to prepare for your shift or "Exit Mode" to decompress after work.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-left">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Follow the Ritual</h3>
                  <p className="text-gray-600">
                    Complete the guided ritual with optional timer support and vibration cues.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-left">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Customize</h3>
                  <p className="text-gray-600">
                    Create your own rituals or use the default ones designed for nursing students.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-left">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                  4
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Stay Consistent</h3>
                  <p className="text-gray-600">
                    Set up reminders to help you build the habit of intentional transitions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="py-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Ready to protect your boundaries?
              </h2>
              <p className="text-gray-600 mb-6">
                Join nursing students who are building healthier work-life transitions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/signin">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Sign In
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="lg" className="w-full sm:w-auto">
                    Sign Up
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
