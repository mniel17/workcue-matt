import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Landing } from '@/pages/Landing'
import { SignIn } from '@/pages/SignIn'
import { SignUp } from '@/pages/SignUp'
import { Home } from '@/pages/Home'
import { Dashboard } from '@/pages/Dashboard'
import { Rituals } from '@/pages/Rituals'
import { Library } from '@/pages/Library'
import { Notify } from '@/pages/Notify'
import { Profile } from '@/pages/Profile'
import { Organization } from '@/pages/Organization'
import { Admin } from '@/pages/Admin'
import { UserManagement } from '@/pages/UserManagement'
import { About } from '@/pages/About'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Landing />
  },
  {
    path: '/signin',
    element: <SignIn />
  },
  {
    path: '/signup',
    element: <SignUp />
  },
  {
    path: '/app',
    element: <Layout />,
    children: [
      {
        path: 'home',
        element: (
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        )
      },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        )
      },
      {
        path: 'rituals',
        element: (
          <ProtectedRoute>
            <Rituals />
          </ProtectedRoute>
        )
      },
      {
        path: 'library',
        element: (
          <ProtectedRoute>
            <Library />
          </ProtectedRoute>
        )
      },
      {
        path: 'notify',
        element: (
          <ProtectedRoute>
            <Notify />
          </ProtectedRoute>
        )
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        )
      },
      {
        path: 'organization',
        element: (
          <ProtectedRoute>
            <Organization />
          </ProtectedRoute>
        )
      },
      {
        path: 'admin',
        element: (
          <ProtectedRoute requireAdmin>
            <Admin />
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/users',
        element: (
          <ProtectedRoute requireAdmin>
            <UserManagement />
          </ProtectedRoute>
        )
      },
      {
        path: 'about',
        element: <About />
      }
    ]
  },
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
])
