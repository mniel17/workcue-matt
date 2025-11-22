import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { Logo } from './Logo'
import { useInstantAuth } from '@/hooks/useInstantAuth'
import { PreloadLink } from './PreloadLink'
import { ThemeToggle } from './ThemeToggle'
import { db } from '@/lib/supabase'
import type { Organization } from '@/types'

interface LayoutProps {
  children?: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { user, profile, signOut } = useInstantAuth()
  console.debug('[Layout] Current user profile:', { role: profile?.role, organization_role: profile?.organization_role, organization_id: profile?.organization_id })
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const hamburgerButtonRef = useRef<HTMLButtonElement>(null)
  const [currentOrganization, setCurrentOrganization] = useState<Organization | null>(null)

  // Load organization details when user has organization_id
  useEffect(() => {
    const loadOrganizationDetails = async () => {
      if (profile?.organization_id) {
        try {
          const org = await db.getOrganizationById(profile.organization_id)
          setCurrentOrganization(org)
        } catch (error) {
          console.error('Error loading organization details:', error)
          setCurrentOrganization(null)
        }
      } else {
        setCurrentOrganization(null)
      }
    }

    loadOrganizationDetails()
  }, [profile?.organization_id])

  // Close mobile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      if (
        mobileMenuRef.current && 
        !mobileMenuRef.current.contains(target) &&
        hamburgerButtonRef.current &&
        !hamburgerButtonRef.current.contains(target)
      ) {
        setMobileMenuOpen(false)
      }
    }

    if (mobileMenuOpen) {
      // Use a small delay to avoid conflicts with button clicks
      const timeoutId = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside)
      }, 100)
      
      return () => {
        clearTimeout(timeoutId)
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [mobileMenuOpen])


  const handleSignOut = async () => {
    console.log('Sign out button clicked')
    try {
      // Add timeout to prevent hanging
      const signOutPromise = signOut()
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Sign out timeout after 3 seconds')), 3000)
      )
      
      const { error } = await Promise.race([signOutPromise, timeoutPromise]) as any
      
      if (error) {
        console.error('Sign out error:', error)
      } else {
        console.log('Sign out successful')
      }
    } catch (err) {
      console.error('Sign out error:', err)
      console.log('Sign out timed out or failed, proceeding with local sign out')
    }
    
    // Always navigate to landing page regardless of Supabase response
    console.log('Navigating to landing page')
    navigate('/')
  }

  const isPublicRoute = ['/', '/signin', '/signup'].includes(location.pathname)

  if (isPublicRoute) {
    return <>{children}</>
  }

  return (
    <div className="bg-gray-50 dark:bg-dark-navy min-h-screen">
      {/* Header */}
      <header className="bg-white/90 dark:bg-dark-navy/90 backdrop-blur-md border-b border-gray-200 dark:border-cyan-300/20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/app/home" className="flex items-center space-x-2">
                <Logo width={28} height={28} className="shrink-0" />
                <span className="text-xl font-bold text-gray-900 dark:text-cyan-300">WorkCue</span>
              </Link>
            </div>

            <nav className="hidden md:flex space-x-8">
              <PreloadLink
                to="/app/home"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === '/app/home'
                    ? 'text-cyan-600 dark:text-cyan-300 bg-cyan-100 dark:bg-cyan-400/10'
                    : 'text-gray-700 dark:text-cyan-100/80 hover:text-cyan-600 dark:hover:text-cyan-300'
                }`}
                delay={50}
              >
                Home
              </PreloadLink>
              <PreloadLink
                to="/app/dashboard"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === '/app/dashboard'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300'
                }`}
                delay={50}
              >
                Dashboard
              </PreloadLink>
              <PreloadLink
                to="/app/rituals"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === '/app/rituals'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300'
                }`}
                delay={50}
              >
                Guided Transitions
              </PreloadLink>
              <PreloadLink
                to="/app/library"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === '/app/library'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300'
                }`}
                delay={50}
              >
                Library
              </PreloadLink>
              {/* Temporarily hidden for build
              <PreloadLink
                to="/app/notify"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === '/app/notify'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300'
                }`}
                delay={50}
              >
                Reminders
              </PreloadLink>
              */}
              <PreloadLink
                to="/app/profile"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === '/app/profile'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300'
                }`}
                delay={50}
              >
                Profile
              </PreloadLink>
              {profile?.role === 'org_owner' && (
                <PreloadLink
                  to="/app/organization"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === '/app/organization'
                      ? 'text-cyan-300 bg-cyan-400/10'
                      : 'text-cyan-100/80 hover:text-cyan-300'
                  }`}
                  delay={50}
                >
                  Organization
                </PreloadLink>
              )}
              <PreloadLink
                to="/app/about"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === '/app/about'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300'
                }`}
                delay={50}
              >
                About
              </PreloadLink>
              {profile?.role === 'admin' && (
                <PreloadLink
                  to="/app/admin"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === '/app/admin'
                      ? 'text-cyan-300 bg-cyan-400/10'
                      : 'text-cyan-100/80 hover:text-cyan-300'
                  }`}
                  delay={50}
                >
                  Admin
                </PreloadLink>
              )}
            </nav>

            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <div className="text-sm text-gray-700 dark:text-cyan-100/80">
                <div>{profile?.display_name || user?.email}</div>
                {currentOrganization && (
                  <div className="text-xs text-gray-500 dark:text-cyan-200/60">
                    {currentOrganization.name}
                  </div>
                )}
              </div>
              
              {/* Desktop sign out button */}
              <button
                onClick={handleSignOut}
                className="hidden md:block px-3 py-2 rounded-md text-sm font-medium text-gray-700 dark:text-cyan-100/80 hover:text-cyan-600 dark:hover:text-cyan-300 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
              >
                Sign Out
              </button>
              
              {/* Mobile menu button */}
              <button
                ref={hamburgerButtonRef}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  console.log('Hamburger button clicked, current state:', mobileMenuOpen)
                  setMobileMenuOpen(!mobileMenuOpen)
                }}
                className="md:hidden p-3 rounded-md text-gray-700 dark:text-cyan-100/80 hover:text-cyan-600 dark:hover:text-cyan-300 hover:bg-gray-100 dark:hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-300 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Toggle mobile menu"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  {mobileMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div ref={mobileMenuRef} className="md:hidden absolute top-full left-0 right-0 bg-white/95 dark:bg-dark-navy/95 backdrop-blur-md border-t border-gray-200 dark:border-cyan-300/20 shadow-2xl z-50">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <PreloadLink
                to="/app/home"
                className={`block px-4 py-3 rounded-md text-base font-medium transition-colors ${
                  location.pathname === '/app/home'
                    ? 'text-cyan-600 dark:text-cyan-300 bg-cyan-100 dark:bg-cyan-400/10'
                    : 'text-gray-700 dark:text-cyan-100/80 hover:text-cyan-600 dark:hover:text-cyan-300 hover:bg-gray-100 dark:hover:bg-white/10'
                }`}
                delay={50}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </PreloadLink>
              <PreloadLink
                to="/app/dashboard"
                className={`block px-4 py-3 rounded-md text-base font-medium transition-colors ${
                  location.pathname === '/app/dashboard'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300 hover:bg-white/10'
                }`}
                delay={50}
                onClick={() => setMobileMenuOpen(false)}
              >
                Dashboard
              </PreloadLink>
              <PreloadLink
                to="/app/rituals"
                className={`block px-4 py-3 rounded-md text-base font-medium transition-colors ${
                  location.pathname === '/app/rituals'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300 hover:bg-white/10'
                }`}
                delay={50}
                onClick={() => setMobileMenuOpen(false)}
              >
                Guided Transitions
              </PreloadLink>
              <PreloadLink
                to="/app/library"
                className={`block px-4 py-3 rounded-md text-base font-medium transition-colors ${
                  location.pathname === '/app/library'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300 hover:bg-white/10'
                }`}
                delay={50}
                onClick={() => setMobileMenuOpen(false)}
              >
                Library
              </PreloadLink>
              {/* Temporarily hidden for build
              <PreloadLink
                to="/app/notify"
                className={`block px-4 py-3 rounded-md text-base font-medium transition-colors ${
                  location.pathname === '/app/notify'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300 hover:bg-white/10'
                }`}
                delay={50}
                onClick={() => setMobileMenuOpen(false)}
              >
                Reminders
              </PreloadLink>
              */}
              <PreloadLink
                to="/app/profile"
                className={`block px-4 py-3 rounded-md text-base font-medium transition-colors ${
                  location.pathname === '/app/profile'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300 hover:bg-white/10'
                }`}
                delay={50}
                onClick={() => setMobileMenuOpen(false)}
              >
                Profile
              </PreloadLink>
              {profile?.role === 'org_owner' && (
                <PreloadLink
                  to="/app/organization"
                  className={`block px-4 py-3 rounded-md text-base font-medium transition-colors ${
                    location.pathname === '/app/organization'
                      ? 'text-cyan-300 bg-cyan-400/10'
                      : 'text-cyan-100/80 hover:text-cyan-300 hover:bg-white/10'
                  }`}
                  delay={50}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Organization
                </PreloadLink>
              )}
              <PreloadLink
                to="/app/about"
                className={`block px-4 py-3 rounded-md text-base font-medium transition-colors ${
                  location.pathname === '/app/about'
                    ? 'text-cyan-300 bg-cyan-400/10'
                    : 'text-cyan-100/80 hover:text-cyan-300 hover:bg-white/10'
                }`}
                delay={50}
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </PreloadLink>
              {profile?.role === 'admin' && (
                <PreloadLink
                  to="/app/admin"
                  className={`block px-4 py-3 rounded-md text-base font-medium transition-colors ${
                    location.pathname === '/app/admin'
                      ? 'text-cyan-300 bg-cyan-400/10'
                      : 'text-cyan-100/80 hover:text-cyan-300 hover:bg-white/10'
                  }`}
                  delay={50}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Admin
                </PreloadLink>
              )}
              <div className="border-t border-gray-200 dark:border-cyan-300/20 pt-2 mt-2">
                <div className="px-4 py-2 flex items-center justify-between">
                  <div className="text-sm text-gray-700 dark:text-cyan-100/80">
                    <div>{profile?.display_name || user?.email}</div>
                    {currentOrganization && (
                      <div className="text-xs text-gray-500 dark:text-cyan-200/60 mt-1">
                        {currentOrganization.name}
                      </div>
                    )}
                  </div>
                  <ThemeToggle />
                </div>
                <button
                  onClick={() => {
                    handleSignOut()
                    setMobileMenuOpen(false)
                  }}
                  className="block w-full text-left px-4 py-3 rounded-md text-base font-medium text-gray-700 dark:text-cyan-100/80 hover:text-cyan-600 dark:hover:text-cyan-300 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="bg-gray-50 dark:bg-dark-navy">
        <Outlet />
      </main>

    </div>
  )
}
