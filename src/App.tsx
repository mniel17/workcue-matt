import { RouterProvider } from 'react-router-dom'
import { router } from '@/routes/router'
import { CacheProvider } from '@/contexts/CacheContext'
import { PagePreloader } from '@/components/PagePreloader'

function App() {
  return (
    <CacheProvider>
      <PagePreloader>
        <RouterProvider router={router} />
      </PagePreloader>
    </CacheProvider>
  )
}

export default App

