import type { RouteObject } from 'react-router-dom'
import Home from '@/pages/Home'
import Privacy from '@/pages/Privacy'
import { useRoutes } from 'react-router-dom'

// Used in @/prerender.tsx
export const routes: RouteObject[] = [
  { path: '/', element: <Home /> },
  { path: '/privacidade', element: <Privacy /> },
]

function App() {
  return useRoutes(routes)
}

export default App
