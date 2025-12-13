import { RouterProvider } from 'react-router-dom'
import { router } from '@/routes/router'
import { CacheProvider } from '@/contexts/CacheContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { PagePreloader } from '@/components/PagePreloader'
import { ErrorBoundary } from '@/components/ErrorBoundary'

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <CacheProvider>
          <PagePreloader>
            <RouterProvider router={router} />
          </PagePreloader>
        </CacheProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App

