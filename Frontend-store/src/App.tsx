import type { RouteObject } from 'react-router-dom'
import Home from '@/pages/Home'
import Category from '@/pages/Category'
import ProductDetail from '@/pages/ProductDetail'
import ProductList from '@/pages/ProductList'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import { CartProvider } from '@/context/CartContext'
import { Outlet, useRoutes } from 'react-router-dom'

function Layout() {
  return (
    <CartProvider>
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
        <Header />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <CartDrawer />
      </div>
    </CartProvider>
  )
}

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/categoria/:slug', element: <Category /> },
      { path: '/produto/:id', element: <ProductDetail /> },
      { path: '/produtos', element: <ProductList /> },
    ],
  },
]

function App() {
  return useRoutes(routes)
}

export default App
