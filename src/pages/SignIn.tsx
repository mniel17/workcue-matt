import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { Button } from '@/components/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card'
import { ThemeToggle } from '@/components/ThemeToggle'

export function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { signIn, user } = useInstantAuth()
  const navigate = useNavigate()

  // Redirect to home if already authenticated
  useEffect(() => {
    if (user) {
      navigate('/app/home', { replace: true })
    }
  }, [user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error } = await signIn(email, password)
      if (error) {
        setError(error.message)
      } else {
        navigate('/app/home')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-navy flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            WorkCue
          </h1>
          <h2 className="text-2xl font-semibold text-gray-700 dark:text-slate-100/80">
            Sign in to your account
          </h2>
        </div>

        <Card className="border border-gray-200 dark:border-cyan-200/20 bg-white dark:bg-white/10 backdrop-blur-lg shadow-lg dark:shadow-2xl dark:shadow-black/30">
          <CardHeader>
            <CardTitle className="text-center text-gray-900 dark:text-white">Welcome back</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 dark:bg-red-400/10 border border-red-200 dark:border-red-400/30 rounded-lg p-4">
                  <p className="text-sm text-red-600 dark:text-red-300">{error}</p>
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-dark-section border border-gray-300 dark:border-cyan-300/20 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-cyan-400 focus:border-transparent placeholder:text-gray-400 dark:placeholder:text-slate-400"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-dark-section border border-gray-300 dark:border-cyan-300/20 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-cyan-400 focus:border-transparent placeholder:text-gray-400 dark:placeholder:text-slate-400"
                  placeholder="Enter your password"
                />
              </div>

              <Button
                type="submit"
                loading={loading}
                className="w-full"
                size="lg"
              >
                Sign in
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 dark:text-slate-100/80">
                Don't have an account?{' '}
                <Link to="/signup" className="text-primary-600 dark:text-cyan-300 hover:text-primary-500 dark:hover:text-cyan-200 font-medium">
                  Sign up
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link to="/" className="text-sm text-gray-500 dark:text-slate-100/60 hover:text-gray-700 dark:hover:text-slate-100/80">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}
