import { products, categories } from '@/data/products'
import ProductCard from '@/components/ProductCard'
import { Package, Search, SlidersHorizontal, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMemo, useState } from 'react'

function ProductList() {
  const [searchParams] = useSearchParams()
  const buscaParam = searchParams.get('busca') || ''
  const [searchInput, setSearchInput] = useState(buscaParam)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<string>('')
  const [showFilters, setShowFilters] = useState(false)

  const filtrados = useMemo(() => {
    let result = [...products]
    if (buscaParam) {
      const q = buscaParam.toLowerCase()
      result = result.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      )
    }
    if (selectedCategory) {
      result = result.filter(p => p.categorySlug === selectedCategory)
    }
    if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price)
    else if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating)
    else if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name))
    return result
  }, [buscaParam, selectedCategory, sortBy])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchInput.trim()) params.set('busca', searchInput.trim())
    window.history.replaceState(null, '', `/produtos${params.toString() ? `?${params.toString()}` : ''}`)
  }

  const clearFilters = () => {
    setSelectedCategory(null)
    setSortBy('')
    setSearchInput('')
    window.history.replaceState(null, '', '/produtos')
  }

  const hasActiveFilters = selectedCategory || sortBy || buscaParam

  return (
    <div>
      <section className="bg-[#0a0a0a]">
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">Todos os Produtos</h1>
          <p className="text-sm text-white/40 mt-1">{products.length} produtos disponíveis</p>
        </div>
      </section>

      <section className="bg-[#0b0b0c] min-h-[50vh]">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
              <div className="relative">
                <input
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  placeholder="Buscar por nome, marca ou categoria..."
                  className="w-full h-11 rounded-xl bg-white/[0.05] border border-white/[0.1] pl-4 pr-12 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#f5c518]/60 focus:ring-1 focus:ring-[#f5c518]/40 transition"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 flex items-center justify-center w-8 h-8 rounded-lg bg-[#f5c518] text-[#0a0a0a] hover:bg-[#ffd633] transition"
                  aria-label="Buscar"
                >
                  <Search size={15} />
                </button>
              </div>
            </form>
            <button
              type="button"
              onClick={() => setShowFilters(v => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white/70 hover:bg-white/[0.1] hover:text-white transition"
            >
              <SlidersHorizontal size={16} />
              Filtros
              {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-[#f5c518]" />}
            </button>
          </div>

          {showFilters && (
            <div className="flex flex-wrap items-center gap-4 mb-8 p-5 rounded-xl bg-white/[0.05] border border-white/[0.1]">
              <div>
                <label className="block text-xs text-white/40 mb-1.5 font-medium">Categoria</label>
                <select
                  value={selectedCategory || ''}
                  onChange={e => setSelectedCategory(e.target.value || null)}
                  className="h-10 rounded-lg bg-[#151517] border border-white/[0.1] px-3 text-sm text-white focus:outline-none focus:border-[#f5c518]/60"
                >
                  <option value="">Todas</option>
                  {categories.map(cat => (
                    <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-white/40 mb-1.5 font-medium">Ordenar por</label>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="h-10 rounded-lg bg-[#151517] border border-white/[0.1] px-3 text-sm text-white focus:outline-none focus:border-[#f5c518]/60"
                >
                  <option value="">Padrão</option>
                  <option value="price-asc">Menor preço</option>
                  <option value="price-desc">Maior preço</option>
                  <option value="rating">Melhor avaliação</option>
                  <option value="name">Nome A-Z</option>
                </select>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5c518]/10 border border-[#f5c518]/20 px-4 py-2 text-sm font-medium text-[#f5c518] hover:bg-[#f5c518]/20 transition mt-5"
                >
                  <X size={14} />
                  Limpar filtros
                </button>
              )}
            </div>
          )}

          {filtrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Package size={48} className="text-white/30" />
              <h3 className="text-lg font-semibold text-white">Nenhum produto encontrado</h3>
              <p className="text-sm text-white/40">Tente ajustar sua busca ou filtros.</p>
              <Link to="/produtos" className="text-sm font-medium text-[#f5c518] hover:text-[#ffd633] transition">
                Limpar busca
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm text-white/40 mb-6">{filtrados.length} resultado(s)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filtrados.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export default ProductList
