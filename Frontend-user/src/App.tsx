import type { RouteObject } from 'react-router-dom'
import Home from '@/pages/Home'
import Departments from '@/pages/Departments'
import DepartmentDetail from '@/pages/DepartmentDetail'
import Chat from '@/pages/Chat'
import NfeDetail from '@/pages/NfeDetail'
import Login from '@/pages/Login'
import Analytics from './pages/Analytics'
import LubAI from './pages/LubAI'
import Logistica from './pages/Logistica'
import Estoque from './pages/Estoque'
import Precificacao from './pages/Precificacao'
import ProdutosServicos from './pages/ProdutosServicos'
import CadastrosAuxiliares from './pages/CadastrosAuxiliares'
import Vendas from './pages/Vendas'
import Transacoes from './pages/Transacoes'
import Usuarios from './pages/Usuarios'
import Suporte from './pages/Suporte'
import Notificacoes from './pages/Notificacoes'
import { useRoutes } from 'react-router-dom'
import { PricingProvider } from '@/contexts/PricingContext'

// Used in @/prerender.tsx
export const routes: RouteObject[] = [
  { path: '/login', element: <Login /> },
  { path: '/', element: <Home /> },
  { path: '/departamentos', element: <Departments /> },
  { path: '/departamentos/:id', element: <DepartmentDetail /> },
  { path: '/vendas', element: <Vendas /> },
  { path: '/transacoes', element: <Transacoes /> },
  { path: '/usuarios', element: <Usuarios /> },
  { path: '/produtos-servicos', element: <ProdutosServicos /> },
  { path: '/cadastros-auxiliares', element: <CadastrosAuxiliares /> },
  { path: '/precificacao', element: <Precificacao /> },
  { path: '/chat', element: <Chat /> },
  { path: '/chat/:id', element: <Chat /> },
  { path: '/nfe', element: <NfeDetail /> },
  { path: '/notificacoes', element: <Notificacoes /> },
  { path: '/suporte', element: <Suporte /> },
  { path: '/analytics', element: <Analytics /> },
  { path: '/estoque', element: <Estoque /> },
  { path: '/logistica', element: <Logistica /> },
  { path: '/lub-ai', element: <LubAI /> },
]

function App() {
  const element = useRoutes(routes)

  return <PricingProvider>{element}</PricingProvider>
}

export default App
