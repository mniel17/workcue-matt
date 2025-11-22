import { RouterProvider } from 'react-router-dom'
import { router } from '@/routes/router'
import { CacheProvider } from '@/contexts/CacheContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { PagePreloader } from '@/components/PagePreloader'

function App() {
  return (
    <ThemeProvider>
      <CacheProvider>
        <PagePreloader>
          <RouterProvider router={router} />
        </PagePreloader>
      </CacheProvider>
    </ThemeProvider>
  )
}

export default App

