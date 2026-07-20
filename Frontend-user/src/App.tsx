import type { RouteObject } from 'react-router-dom'
import Home from '@/pages/Home'
import UnitDetail from '@/pages/UnitDetail'
import Departments from '@/pages/Departments'
import DepartmentDetail from '@/pages/DepartmentDetail'
import Chat from '@/pages/Chat'
import Nfe from '@/pages/Nfe'
import Login from '@/pages/Login'
import Analytics from './pages/Analytics'
import AnalyticsDashboardPage from '@/analytics/pages/AnalyticsDashboardPage'
import MetricAnalysisPage from '@/analytics/pages/MetricAnalysisPage'
import LubAI from './pages/LubAI'
import Logistica from './pages/Logistica'
import Estoque from './pages/Estoque'
import Inventario from './pages/Inventario'
import Precificacao from './pages/Precificacao'
import ProdutosServicos from './pages/ProdutosServicos'
import CadastrosAuxiliares from './pages/CadastrosAuxiliares'
import Vendas from './pages/Vendas'
import VendasBalcao from './pages/VendasBalcao'
import VendasCanal from './pages/VendasCanal'
import VendasCotacoes from './pages/VendasCotacoes'
import VendasLista from './pages/VendasLista'
import Transacoes from './pages/Transacoes'
import Usuarios from './pages/Usuarios'
import PessoasMais from './pages/PessoasMais'
import Perfil from './pages/Perfil'
import Suporte from './pages/Suporte'
import Notificacoes from './pages/Notificacoes'
import { useRoutes } from 'react-router-dom'
import { PricingProvider } from '@/contexts/PricingContext'

// Used in @/prerender.tsx
export const routes: RouteObject[] = [
  { path: '/', element: <Login /> },
  { path: '/login', element: <Login /> },
  { path: '/unidades', element: <Home /> },
  { path: '/unidades/:id', element: <UnitDetail /> },
  { path: '/departamentos', element: <Departments /> },
  { path: '/departamentos/:id', element: <DepartmentDetail /> },
  { path: '/vendas', element: <Vendas /> },
  { path: '/vendas/balcao', element: <VendasBalcao /> },
  { path: '/vendas/cotacoes', element: <VendasCotacoes /> },
  { path: '/vendas/:canal/lista', element: <VendasLista /> },
  { path: '/vendas/:canal', element: <VendasCanal /> },
  { path: '/transacoes', element: <Transacoes /> },
  { path: '/usuarios', element: <Usuarios /> },
  { path: '/pessoas-mais', element: <PessoasMais /> },
  { path: '/perfil', element: <Perfil /> },
  { path: '/produtos-servicos', element: <ProdutosServicos /> },
  { path: '/cadastros-auxiliares', element: <CadastrosAuxiliares /> },
  { path: '/precificacao', element: <Precificacao /> },
  { path: '/chat', element: <Chat /> },
  { path: '/chat/:id', element: <Chat /> },
  { path: '/nfe', element: <Nfe /> },
  { path: '/notificacoes', element: <Notificacoes /> },
  { path: '/suporte', element: <Suporte /> },
  { path: '/analytics', element: <Analytics /> },
  { path: '/analytics-engine', element: <AnalyticsDashboardPage /> },
  { path: '/analytics-engine/metric/:id', element: <MetricAnalysisPage /> },
  { path: '/inventario', element: <Inventario /> },
  { path: '/estoque', element: <Estoque /> },
  { path: '/logistica', element: <Logistica /> },
  { path: '/lub-ai', element: <LubAI /> },
]

function App() {
  const element = useRoutes(routes)

  return <PricingProvider>{element}</PricingProvider>
}

export default App
