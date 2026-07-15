import { useCart } from '@/context/CartContext'
import { categories } from '@/data/products'
import {Heart, Menu, Search, ShoppingCart, X} from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Logo from './Logo'

export default function Header() {
  const { totalItems, openCart } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim())
      navigate(`/produtos?busca=${encodeURIComponent(query.trim())}`)
    setMobileOpen(false)
  }

  const handleFavorites = () => {
    toast('Em breve: sua lista de favoritos.', { icon: '❤️' })
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Main bar */}
      <div className="bg-[#0a0a0a]/95 backdrop-blur border-b border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-5 flex items-center gap-4 h-16">
          <button
            type="button"
            className="lg:hidden text-white"
            onClick={() => setMobileOpen(v => !v)}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <Logo />

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md ml-4">
            <div className="relative w-full">
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Buscar óleo, pneu, filtro..."
                className="w-full h-10 rounded-full bg-white/[0.05] border border-white/[0.1] pl-4 pr-11 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#f5c518]/60 focus:ring-1 focus:ring-[#f5c518]/40 transition"
              />
              <button
                type="submit"
                className="absolute right-1 top-1 flex items-center justify-center w-8 h-8 rounded-full bg-[#f5c518] text-[#0a0a0a] hover:bg-[#ffd633] transition"
                aria-label="Buscar"
              >
                <Search size={15} />
              </button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleFavorites}
              aria-label="Favoritos"
              className="relative flex items-center justify-center w-11 h-11 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-white/80 transition hover:text-[#f5c518]"
            >
              <Heart size={20} />
            </button>
            <button
              type="button"
              onClick={openCart}
              className="relative flex items-center justify-center w-11 h-11 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-white transition"
              aria-label="Carrinho"
            >
              <ShoppingCart size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-[#f5c518] text-[#0a0a0a] text-[11px] font-bold">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Category nav (desktop) */}
      <nav className="hidden lg:block border-b border-white/[0.06] bg-[#0a0a0a]/80">
        <div className="mx-auto max-w-7xl px-5">
          <ul className="flex items-center gap-1">
            {categories.map(cat => (
              <li key={cat.slug}>
                <Link
                  to={`/categoria/${cat.slug}`}
                  className="inline-flex items-center px-3 py-2.5 text-sm font-medium text-white/60 hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/produtos"
                className="inline-flex items-center px-3 py-2.5 text-sm font-semibold text-[#f5c518] hover:bg-[#f5c518]/10 rounded-lg transition-colors"
              >
                Ver todos
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0a0a0a] border-b border-white/[0.06] px-5 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Buscar produtos..."
              className="w-full h-10 rounded-full bg-white/[0.05] border border-white/[0.1] pl-4 pr-11 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#f5c518]/60"
            />
            <button type="submit" className="absolute right-1 top-1 w-8 h-8 rounded-full bg-[#f5c518] text-[#0a0a0a] flex items-center justify-center" aria-label="Buscar">
              <Search size={15} />
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {categories.map(cat => (
              <Link
                key={cat.slug}
                to={`/categoria/${cat.slug}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-white/[0.05] px-3 py-2.5 text-sm font-medium text-white/70 hover:bg-white/[0.1] hover:text-white transition"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
