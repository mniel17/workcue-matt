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
    <div className="min-h-screen bg-gray-50 dark:bg-dark-navy text-gray-900 dark:text-white">
      {/* Navigation Bar */}
      <nav className="bg-white/90 dark:bg-dark-navy/90 backdrop-blur-md border-b border-gray-200 dark:border-cyan-300/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-3">
                <Logo className="w-8 h-8" />
                <span className="text-2xl font-bold text-cyan-600 dark:text-cyan-300">
                  WorkCue
                </span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/signin">
                <Button variant="ghost" size="sm" className="text-cyan-100/80 hover:text-cyan-300 hover:bg-white/10">
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="bg-cyan-400 text-[#041128] hover:bg-cyan-300 shadow-lg shadow-cyan-400/25">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 bg-gradient-to-br from-dark-navy via-dark-section to-dark-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-5 py-1.5 text-xs font-semibold uppercase tracking-[0.4em] text-cyan-200/90 mb-6">
              Private Beta
            </span>
            <h1 className="text-5xl lg:text-7xl font-extrabold text-white mb-6 tracking-tight">
              Protect Your
              <span className="text-cyan-300"> Mental Health</span>
            </h1>
            <p className="text-xl lg:text-2xl text-slate-100 mb-8 max-w-4xl mx-auto leading-relaxed">
              Based on research with nursing students and professionals, this study reveals the critical need for 
              intentional role micro-transitions between nursing and personal identities. WorkCue provides 
              evidence-based support for this essential skill.
            </p>
            
            {/* Key Benefits */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-12">
              <div className="rounded-3xl border border-cyan-200/20 bg-white/10 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur-lg">
                <div className="flex justify-center mb-4">
                  <Shield className="w-12 h-12 text-cyan-300" />
                </div>
                <div className="text-lg font-semibold text-white mb-2">Protect Your Boundaries</div>
                <div className="text-slate-100/80">Create clear separation between work and personal life</div>
              </div>
              <div className="rounded-3xl border border-cyan-200/20 bg-white/10 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur-lg">
                <div className="flex justify-center mb-4">
                  <Heart className="w-12 h-12 text-cyan-300" />
                </div>
                <div className="text-lg font-semibold text-white mb-2">Build Resilience</div>
                <div className="text-slate-100/80">Develop healthy coping strategies for clinical stress</div>
              </div>
              <div className="rounded-3xl border border-cyan-200/20 bg-white/10 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur-lg">
                <div className="flex justify-center mb-4">
                  <TrendingUp className="w-12 h-12 text-cyan-300" />
                </div>
                <div className="text-lg font-semibold text-white mb-2">Sustain Your Career</div>
                <div className="text-slate-100/80">Prevent burnout and maintain long-term well-being</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup">
                <Button size="lg" className="bg-cyan-400 text-[#041128] hover:bg-cyan-300 shadow-lg shadow-cyan-400/25 text-lg px-8 py-4 rounded-full">
                  Start Your Journey
                </Button>
              </Link>
              <Link to="/signin">
                <Button variant="outline" size="lg" className="border border-white/15 bg-white/5 text-cyan-100 hover:border-white/30 hover:bg-white/10 text-lg px-8 py-4 rounded-full">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 bg-light-bg text-light-text">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c4cff8] bg-white px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-light-textTertiary sm:text-sm mb-6">
              The Challenge
            </span>
            <h2 className="text-4xl font-bold text-light-text mb-6">
              The Nursing Challenge
            </h2>
            <p className="text-xl text-light-textSecondary max-w-3xl mx-auto">
              Research shows nurses and nursing students struggle with being "trapped in work mode" - unable to mentally 
              and emotionally detach from their professional identity, even during personal activities. 
              This leads to role conflict, stress, and burnout.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-10 w-10 flex-none items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-base font-semibold text-cyan-300">01</span>
                <div>
                  <h3 className="text-lg font-semibold text-light-text mb-2">Trapped in Work Mode</h3>
                  <p className="text-light-textSecondary">Nurses report difficulty mentally and emotionally detaching from their professional identity, even during personal activities.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <span className="inline-flex h-10 w-10 flex-none items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-base font-semibold text-cyan-300">02</span>
                <div>
                  <h3 className="text-lg font-semibold text-light-text mb-2">Role Conflict</h3>
                  <p className="text-light-textSecondary">Professional responsibilities interfere with personal life, leading to stress and burnout.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <span className="inline-flex h-10 w-10 flex-none items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-base font-semibold text-cyan-300">03</span>
                <div>
                  <h3 className="text-lg font-semibold text-light-text mb-2">Lack of Transition Skills</h3>
                  <p className="text-light-textSecondary">Nurses need support to develop effective micro-transition strategies between roles.</p>
                </div>
              </div>
            </div>
            
            <div className="rounded-3xl border border-white/60 bg-white p-8 shadow-xl shadow-[#b6c4ff]/40">
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <AlertCircle className="w-16 h-16 text-cyan-400" />
                </div>
                <h3 className="text-2xl font-bold text-light-text mb-4">The Reality</h3>
                <p className="text-light-textSecondary text-lg">
                  "I come home from work and I'm still thinking about my patients. 
                  I can't turn off the nurse in me, even when I'm trying to rest or spend time with family."
                </p>
                <p className="text-sm text-light-textSecondary/70 mt-4">- Anonymous nurse</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="py-20 bg-dark-section text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.4em] text-cyan-100/80 sm:text-sm mb-6">
              Solution
            </span>
            <h2 className="text-4xl font-bold mb-6">
              The WorkCue Solution
            </h2>
            <p className="text-xl text-slate-100/80 max-w-3xl mx-auto">
              Based on qualitative research with nurses and nursing students, WorkCue addresses the three main themes 
              identified: strategies for role transitions, mindful nursing practice, and professional socialization.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            <Card className="border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30">
              <CardContent className="text-center py-8">
                <div className="flex justify-center mb-6">
                  <Brain className="w-16 h-16 text-cyan-300" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-white">Role Transition Strategies</h3>
                <p className="text-slate-100/80 text-lg">
                  Research-identified strategies for getting in and out of work mode, including 
                  debriefing sessions, routines, and intentional boundary-setting.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30">
              <CardContent className="text-center py-8">
                <div className="flex justify-center mb-6">
                  <Heart className="w-16 h-16 text-cyan-300" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-white">Mindful Nursing Practice</h3>
                <p className="text-slate-100/80 text-lg">
                  Evidence-based mindfulness techniques including self-affirmations and emotional 
                  regulation to manage clinical stress and reduce role strain.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-cyan-200/20 bg-white/10 backdrop-blur-lg shadow-2xl shadow-black/30">
              <CardContent className="text-center py-8">
                <div className="flex justify-center mb-6">
                  <Leaf className="w-16 h-16 text-cyan-300" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-white">Professional Socialization</h3>
                <p className="text-slate-100/80 text-lg">
                  Support for professional socialization and immersion, helping you develop 
                  professional identity while maintaining personal boundaries.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-light-bg text-light-text">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-light-text mb-6">
              How WorkCue Works
            </h2>
            <p className="text-xl text-light-textSecondary max-w-3xl mx-auto">
              Simple, research-backed rituals that fit into your busy schedule
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-cyan-400 text-[#041128] rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-6 shadow-lg shadow-cyan-400/25">
                1
              </div>
              <h3 className="text-xl font-semibold mb-4 text-light-text">Choose Your Transition</h3>
              <p className="text-light-textSecondary">
                Select "Enter Mode" to prepare for your shift or clinical work, or "Exit Mode" to decompress and return to personal life.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-cyan-400 text-[#041128] rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-6 shadow-lg shadow-cyan-400/25">
                2
              </div>
              <h3 className="text-xl font-semibold mb-4 text-light-text">Follow the Ritual</h3>
              <p className="text-light-textSecondary">
                Complete guided breathing, mindfulness, or reflection exercises designed specifically for nurses and nursing students.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-cyan-400 text-[#041128] rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-6 shadow-lg shadow-cyan-400/25">
                3
              </div>
              <h3 className="text-xl font-semibold mb-4 text-light-text">Customize Your Practice</h3>
              <p className="text-light-textSecondary">
                Create personal rituals or modify existing ones to match your unique needs and schedule.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-cyan-400 text-[#041128] rounded-full flex items-center justify-center font-bold text-xl mx-auto mb-6 shadow-lg shadow-cyan-400/25">
                4
              </div>
              <h3 className="text-xl font-semibold mb-4 text-light-text">Build Healthy Habits</h3>
              <p className="text-light-textSecondary">
                Set gentle reminders to help you establish consistent transition practices that protect your well-being.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Research Backing */}
      <section className="py-20 bg-dark-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-cyan-300/20 bg-dark-card/80 p-12 text-white shadow-2xl shadow-black/50">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-6">Backed by Research</h2>
              <p className="text-xl text-slate-100/80 max-w-3xl mx-auto">
                WorkCue is based on qualitative research with nurses and nursing students, 
                exploring their lived experiences with role micro-transitions and professional identity development.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <BookOpen className="w-12 h-12 text-cyan-300" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Qualitative Research</h3>
                <p className="text-slate-100/70">
                  Interpretive phenomenological study with nurses and nursing students using semi-structured interviews until data saturation.
                </p>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <Brain className="w-12 h-12 text-cyan-300" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Three Main Themes</h3>
                <p className="text-slate-100/70">
                  Strategies for role transitions, cultivating mindful practice, and professional socialization and immersion.
                </p>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <Stethoscope className="w-12 h-12 text-cyan-300" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Role Theory Framework</h3>
                <p className="text-slate-100/70">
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
      <section className="py-20 bg-dark-navy">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Card className="border border-cyan-300/20 shadow-2xl bg-dark-card/80 backdrop-blur-lg text-white">
            <CardContent className="py-16">
              <h2 className="text-4xl font-bold mb-6">
                Ready to Protect Your Mental Health?
              </h2>
              <p className="text-xl text-slate-100/80 mb-8 max-w-2xl mx-auto">
                Join thousands of nurses and nursing students who are building healthier relationships with their work and themselves.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/signup">
                  <Button size="lg" className="bg-cyan-400 text-[#041128] hover:bg-cyan-300 shadow-lg shadow-cyan-400/25 text-lg px-8 py-4 rounded-full">
                    Start Your Journey
                  </Button>
                </Link>
                <Link to="/signin">
                  <Button size="lg" className="border border-white/15 bg-white/5 text-cyan-100 hover:border-white/30 hover:bg-white/10 text-lg px-8 py-4 rounded-full">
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
