import { products, categories, brands } from '@/data/products'
import ProductCard from '@/components/ProductCard'
import { Package, SlidersHorizontal, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMemo, useState } from 'react'

const PAGE_SIZE = 8

function ProductList() {
  const [searchParams] = useSearchParams()
  const buscaParam = searchParams.get('busca') || ''
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null)
  const [maxPrice, setMaxPrice] = useState<number>(600)
  const [sortBy, setSortBy] = useState<string>('')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [page, setPage] = useState(1)

  const searchBrand = useMemo(() => {
    const q = buscaParam.trim().toLowerCase()
    return brands.find(b => b.toLowerCase() === q) || null
  }, [buscaParam])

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
    if (selectedBrand) {
      result = result.filter(p => p.brand === selectedBrand)
    }
    result = result.filter(p => p.price <= maxPrice)
    if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price)
    else if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating)
    else if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name))
    return result
  }, [buscaParam, selectedCategory, selectedBrand, maxPrice, sortBy])

  const totalPages = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtrados.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const brandProducts = useMemo(
    () => (searchBrand ? products.filter(p => p.brand === searchBrand).slice(0, 8) : []),
    [searchBrand],
  )

  const clearFilters = () => {
    setSelectedCategory(null)
    setSelectedBrand(null)
    setMaxPrice(600)
    setSortBy('')
    setPage(1)
    window.history.replaceState(null, '', '/produtos')
  }

  const hasActiveFilters = selectedCategory || selectedBrand || sortBy || maxPrice < 600 || buscaParam

  const brandLogo = searchBrand ? (
    <div className="mb-4 flex items-center gap-3 rounded-2xl bg-[#151517] border border-white/[0.06] p-4">
      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[#f5c518] text-[#0a0a0a]">
        <span className="font-display text-2xl font-extrabold">{searchBrand.charAt(0)}</span>
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/45">Marca</p>
        <p className="truncate font-display text-lg font-bold text-white">{searchBrand}</p>
      </div>
    </div>
  ) : null

  const sidebar = (
    <aside className="lg:sticky lg:top-32 w-full lg:w-64 shrink-0">
      <div className="rounded-2xl bg-[#151517] border border-white/[0.06] p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-white">Filtros</h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#f5c518] hover:text-[#ffd633] transition"
            >
              <X size={13} />
              Limpar
            </button>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-3">Categorias</h3>
            <ul className="space-y-1">
              <li>
                <button
                  type="button"
                  onClick={() => { setSelectedCategory(null); setPage(1) }}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm transition ${
                    !selectedCategory ? 'bg-[#f5c518]/10 text-[#f5c518] font-medium' : 'text-white/70 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  Todas
                </button>
              </li>
              {categories.map(cat => (
                <li key={cat.slug}>
                  <button
                    type="button"
                    onClick={() => { setSelectedCategory(cat.slug); setPage(1) }}
                    className={`w-full text-left rounded-lg px-3 py-2 text-sm transition ${
                      selectedCategory === cat.slug ? 'bg-[#f5c518]/10 text-[#f5c518] font-medium' : 'text-white/70 hover:bg-white/[0.05] hover:text-white'
                    }`}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-3">Marca</h3>
            <ul className="space-y-1">
              <li>
                <button
                  type="button"
                  onClick={() => { setSelectedBrand(null); setPage(1) }}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm transition ${
                    !selectedBrand ? 'bg-[#f5c518]/10 text-[#f5c518] font-medium' : 'text-white/70 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  Todas
                </button>
              </li>
              {brands.map(brand => (
                <li key={brand}>
                  <button
                    type="button"
                    onClick={() => { setSelectedBrand(brand); setPage(1) }}
                    className={`w-full text-left rounded-lg px-3 py-2 text-sm transition ${
                      selectedBrand === brand ? 'bg-[#f5c518]/10 text-[#f5c518] font-medium' : 'text-white/70 hover:bg-white/[0.05] hover:text-white'
                    }`}
                  >
                    {brand}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50">Preço máximo</h3>
              <span className="text-xs font-semibold text-white">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={20}
              max={600}
              step={10}
              value={maxPrice}
              onChange={e => { setMaxPrice(Number(e.target.value)); setPage(1) }}
              className="w-full accent-[#f5c518]"
            />
            <div className="flex justify-between text-[11px] text-white/40 mt-1">
              <span>R$ 20</span>
              <span>R$ 600</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-3">Ordenar por</h3>
            <select
              value={sortBy}
              onChange={e => { setSortBy(e.target.value); setPage(1) }}
              className="w-full h-10 rounded-lg bg-[#0a0a0a] border border-white/[0.1] px-3 text-sm text-white focus:outline-none focus:border-[#f5c518]/60"
            >
              <option value="">Mais relevantes</option>
              <option value="price-asc">Menor preço</option>
              <option value="price-desc">Maior preço</option>
              <option value="rating">Melhor avaliação</option>
              <option value="name">Nome A-Z</option>
            </select>
          </div>
        </div>
      </div>
    </aside>
  )

  return (
    <div>
      <section className="bg-[#0b0b0c] min-h-[50vh]">
        <div className="mx-auto max-w-7xl px-5 py-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <p className="text-sm text-white/50">
              {buscaParam ? `Resultados para "${buscaParam}"` : `${filtrados.length} produto(s)`}
            </p>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(v => !v)}
              className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white/70 hover:bg-white/[0.1] hover:text-white transition"
            >
              <SlidersHorizontal size={16} />
              Filtros
              {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-[#f5c518]" />}
            </button>
          </div>

          <div className="flex gap-8">
            {/* Sidebar desktop */}
            <div className="hidden lg:block">
              {brandLogo}
              {sidebar}
            </div>

            {/* Sidebar mobile (drawer) */}
            {mobileFiltersOpen && (
              <div className="lg:hidden fixed inset-0 z-50 flex">
                <div className="flex-1 bg-black/60" onClick={() => setMobileFiltersOpen(false)} />
                <div className="w-80 max-w-[85%] h-full overflow-y-auto bg-[#0b0b0c] border-l border-white/[0.06] p-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-display text-lg font-bold text-white">Filtros</span>
                    <button type="button" onClick={() => setMobileFiltersOpen(false)} className="text-white/50 hover:text-white" aria-label="Fechar">
                      <X size={22} />
                    </button>
                  </div>
                  {brandLogo}
                  {sidebar}
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="mt-4 w-full rounded-full bg-[#f5c518] py-3 text-sm font-bold text-[#0a0a0a] hover:bg-[#ffd633] transition"
                  >
                    Ver resultados
                  </button>
                </div>
              </div>
            )}

            {filtrados.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-20 gap-4">
                <Package size={48} className="text-white/30" />
                <h3 className="text-lg font-semibold text-white">Nenhum produto encontrado</h3>
                <p className="text-sm text-white/50">Tente ajustar sua busca ou filtros.</p>
                <button type="button" onClick={clearFilters} className="text-sm font-medium text-[#f5c518] hover:text-[#ffd633] transition">
                  Limpar filtros
                </button>
              </div>
            ) : (
              <div className="flex-1">
                {searchBrand && brandProducts.length > 0 && (
                  <div className="mb-6 overflow-hidden rounded-2xl border border-white/[0.06] bg-[#151517] p-4 sm:p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f5c518] text-[#0a0a0a]">
                          <span className="font-display text-lg font-extrabold">{searchBrand.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="font-display text-base font-extrabold text-white sm:text-lg">
                            Produtos <span className="text-[#f5c518]">{searchBrand}</span>
                          </p>
                          <p className="text-xs text-white/45">Confira toda a linha disponível</p>
                        </div>
                      </div>
                      <Link to="/produtos" className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-[#f5c518] hover:text-[#ffd633] transition">
                        Ver tudo
                      </Link>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
                      {brandProducts.map(p => (
                        <Link
                          key={p.id}
                          to={`/produto/${p.id}`}
                          className="group flex w-44 shrink-0 snap-start flex-col overflow-hidden rounded-xl bg-[#0a0a0a] border border-white/[0.06] transition hover:border-[#f5c518]/40"
                        >
                          <div className="relative aspect-square overflow-hidden bg-white/[0.03]">
                            <img src={p.image} alt={p.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                            {p.badge && (
                              <span className="absolute top-2 left-2 rounded-full bg-[#f5c518] px-2 py-0.5 text-[10px] font-bold text-[#0a0a0a]">
                                {p.badge}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col p-3">
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#f5c518]">{p.brand}</span>
                            <p className="mt-1 line-clamp-2 text-xs font-semibold text-white group-hover:text-[#f5c518] transition min-h-[2rem]">
                              {p.name}
                            </p>
                            <p className="mt-2 text-sm font-extrabold text-white">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.price)}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:[grid-template-columns:repeat(auto-fill,minmax(220px,1fr))] gap-5">
                  {paginated.map(product => (
                    <ProductCard key={product.id} product={product} />
                ))}

              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="inline-flex items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/[0.1] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Anterior
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      aria-current={p === currentPage ? 'page' : undefined}
                      className={`inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-semibold transition ${
                        p === currentPage
                          ? 'bg-[#f5c518] text-[#0a0a0a]'
                          : 'border border-white/[0.1] bg-white/[0.05] text-white/70 hover:bg-white/[0.1] hover:text-white'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="inline-flex items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/[0.1] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Próxima
                  </button>
                </div>
              )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default ProductList
