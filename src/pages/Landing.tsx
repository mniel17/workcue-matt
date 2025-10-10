import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Button } from '@/components/Button'
import { Card, CardContent } from '@/components/Card'
import { Logo } from '@/components/Logo'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { 
  AlertCircle, 
  Heart, 
  Brain, 
  BookOpen, 
  Stethoscope,
  Shield,
  Leaf,
  TrendingUp
} from 'lucide-react'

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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Navigation Bar */}
      <nav className="bg-white/90 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-3">
                <Logo className="w-8 h-8" />
                <span className="text-2xl font-bold text-indigo-600">
                  WorkCue
                </span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/signin">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 mb-6">
              Protect Your
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600"> Mental Health</span>
            </h1>
            <p className="text-xl lg:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
              Based on research with 17 undergraduate nursing students, this study reveals the critical need for 
              intentional role micro-transitions between nursing and personal identities. WorkCue provides 
              evidence-based support for this essential skill.
            </p>
            
            {/* Key Benefits */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-12">
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 shadow-lg text-center">
                <div className="flex justify-center mb-4">
                  <Shield className="w-12 h-12 text-indigo-600" />
                </div>
                <div className="text-lg font-semibold text-gray-900 mb-2">Protect Your Boundaries</div>
                <div className="text-gray-600">Create clear separation between work and personal life</div>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 shadow-lg text-center">
                <div className="flex justify-center mb-4">
                  <Heart className="w-12 h-12 text-purple-600" />
                </div>
                <div className="text-lg font-semibold text-gray-900 mb-2">Build Resilience</div>
                <div className="text-gray-600">Develop healthy coping strategies for clinical stress</div>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 shadow-lg text-center">
                <div className="flex justify-center mb-4">
                  <TrendingUp className="w-12 h-12 text-green-600" />
                </div>
                <div className="text-lg font-semibold text-gray-900 mb-2">Sustain Your Career</div>
                <div className="text-gray-600">Prevent burnout and maintain long-term well-being</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup">
                <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-lg px-8 py-4">
                  Start Your Journey
                </Button>
              </Link>
              <Link to="/signin">
                <Button variant="outline" size="lg" className="text-lg px-8 py-4">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              The Nursing Student Challenge
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Research shows nursing students struggle with being "trapped in nurse mode" - unable to mentally 
              and emotionally detach from their professional identity, even during personal activities. 
              This leads to role conflict, stress, and burnout.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Trapped in Nurse Mode</h3>
                  <p className="text-gray-600">Students report difficulty mentally and emotionally detaching from their nursing identity, even during personal activities.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Role Conflict</h3>
                  <p className="text-gray-600">Professional responsibilities interfere with personal life, leading to stress and burnout.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Lack of Transition Skills</h3>
                  <p className="text-gray-600">Students need support to develop effective micro-transition strategies between roles.</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-3xl p-8">
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <AlertCircle className="w-16 h-16 text-red-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">The Reality</h3>
                <p className="text-gray-600 text-lg">
                  "I come home from clinicals and I'm still thinking about my patients. 
                  I can't turn off the nurse in me, even when I'm trying to study or spend time with family."
                </p>
                <p className="text-sm text-gray-500 mt-4">- Anonymous nursing student</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              The WorkCue Solution
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Based on qualitative research with 17 nursing students, WorkCue addresses the three main themes 
              identified: strategies for role transitions, mindful nursing practice, and professional socialization.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            <Card className="border-0 shadow-xl bg-gradient-to-br from-indigo-50 to-blue-50">
              <CardContent className="text-center py-8">
                <div className="flex justify-center mb-6">
                  <Brain className="w-16 h-16 text-indigo-600" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-indigo-900">Role Transition Strategies</h3>
                <p className="text-gray-600 text-lg">
                  Research-identified strategies for getting in and out of nurse mode, including 
                  debriefing sessions, routines, and intentional boundary-setting.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
              <CardContent className="text-center py-8">
                <div className="flex justify-center mb-6">
                  <Heart className="w-16 h-16 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-purple-900">Mindful Nursing Practice</h3>
                <p className="text-gray-600 text-lg">
                  Evidence-based mindfulness techniques including self-affirmations and emotional 
                  regulation to manage clinical stress and reduce role strain.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="text-center py-8">
                <div className="flex justify-center mb-6">
                  <Leaf className="w-16 h-16 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-green-900">Professional Socialization</h3>
                <p className="text-gray-600 text-lg">
                  Support for nursing student socialization and immersion, helping you develop 
                  professional identity while maintaining personal boundaries.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              How WorkCue Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Simple, research-backed rituals that fit into your busy schedule
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-6">
                1
              </div>
              <h3 className="text-xl font-semibold mb-4">Choose Your Transition</h3>
              <p className="text-gray-600">
                Select "Enter Mode" to prepare for clinical work or "Exit Mode" to decompress and return to personal life.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-6">
                2
              </div>
              <h3 className="text-xl font-semibold mb-4">Follow the Ritual</h3>
              <p className="text-gray-600">
                Complete guided breathing, mindfulness, or reflection exercises designed specifically for nursing students.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-6">
                3
              </div>
              <h3 className="text-xl font-semibold mb-4">Customize Your Practice</h3>
              <p className="text-gray-600">
                Create personal rituals or modify existing ones to match your unique needs and schedule.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-6">
                4
              </div>
              <h3 className="text-xl font-semibold mb-4">Build Healthy Habits</h3>
              <p className="text-gray-600">
                Set gentle reminders to help you establish consistent transition practices that protect your well-being.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Research Backing */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-12 text-white">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-6">Backed by Research</h2>
              <p className="text-xl text-indigo-100 max-w-3xl mx-auto">
                WorkCue is based on qualitative research with 17 undergraduate nursing students, 
                exploring their lived experiences with role micro-transitions and professional identity development.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <BookOpen className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Qualitative Research</h3>
                <p className="text-indigo-100">
                  Interpretive phenomenological study with 17 nursing students using semi-structured interviews until data saturation.
                </p>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <Brain className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Three Main Themes</h3>
                <p className="text-indigo-100">
                  Strategies for role transitions, cultivating mindful practice, and professional socialization and immersion.
                </p>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <Stethoscope className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Role Theory Framework</h3>
                <p className="text-indigo-100">
                  Grounded in role theory, cued switching, and parasympathetic response for effective micro-transitions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {/* <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              What Nursing Students Say
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="text-4xl mb-4">💙</div>
                <p className="text-gray-600 mb-6 italic">
                  "WorkCue has completely changed how I handle clinical rotations. I can actually leave work at work now."
                </p>
                <div className="font-semibold text-gray-900">Sarah M.</div>
                <div className="text-sm text-gray-500">3rd Year Nursing Student</div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="text-4xl mb-4">✨</div>
                <p className="text-gray-600 mb-6 italic">
                  "The breathing exercises before clinicals help me stay calm and focused. I feel more confident."
                </p>
                <div className="font-semibold text-gray-900">Marcus T.</div>
                <div className="text-sm text-gray-500">2nd Year Nursing Student</div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="text-4xl mb-4">🌱</div>
                <p className="text-gray-600 mb-6 italic">
                  "I finally have boundaries between school and life. My relationships have improved so much."
                </p>
                <div className="font-semibold text-gray-900">Jessica L.</div>
                <div className="text-sm text-gray-500">4th Year Nursing Student</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section> */}

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Card className="border-0 shadow-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
            <CardContent className="py-16">
              <h2 className="text-4xl font-bold mb-6">
                Ready to Protect Your Mental Health?
              </h2>
              <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
                Join thousands of nursing students who are building healthier relationships with their work and themselves.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/signup">
                  <Button size="lg" className="bg-white text-indigo-600 hover:bg-gray-100 text-lg px-8 py-4">
                    Start Your Journey
                  </Button>
                </Link>
                <Link to="/signin">
                  <Button size="lg" className="bg-white text-indigo-600 hover:bg-gray-100 text-lg px-8 py-4">
                    Sign In
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
