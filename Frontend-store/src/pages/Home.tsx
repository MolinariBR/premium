import { useEffect, useState } from 'react'
import ProductCard from '@/components/ProductCard'
import { categories, products } from '@/data/products'
import { ArrowRight, ChevronRight, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

const heroProducts = products.filter(p => p.badge === 'Mais Vendido')
const bestsellers = heroProducts.length > 0 ? heroProducts : products.slice(0, 3)
const featuredProducts = products.slice(0, 6)
const carouselImages = products.slice(0, 5)

function Home() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % carouselImages.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div>
      <section className="relative overflow-hidden bg-[#0a0a0a]">
        {/* Carrossel de imagens em largura total */}
        <div className="absolute inset-0">
          {carouselImages.map((product, index) => (
            <img
              key={product.id}
              src={product.image}
              alt={product.name}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                index === active ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          {/* Overlay assimétrico: escuro atrás do texto (esquerda), imagem visível à direita */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-[#0a0a0a]/50" />
        </div>

        <div className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-[#f5c518]/[0.12] blur-[120px]" />

        <div className="relative mx-auto flex min-h-[88svh] max-w-7xl flex-col justify-center px-5 py-24 md:py-28">
          {/* Copy sobreposta (eixo esquerdo) */}
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f5c518]/20 bg-[#f5c518]/10 px-4 py-1.5 text-xs font-medium text-[#f5c518] mb-6">
              <Star size={14} className="fill-[#f5c518]" />
              Distribuidor Oficial Premium Lub
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.05] text-white md:text-6xl">
              A força que move
              <br />
              <span className="text-[#f5c518]">seu motor</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-white/70 md:text-lg">
              Lubrificantes, pneus, filtros e ferramentas com qualidade profissional e entrega rápida no Maranhão e Pará.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/produtos"
                className="inline-flex items-center gap-2 rounded-full bg-[#f5c518] px-7 py-3.5 text-sm font-bold text-[#0a0a0a] transition hover:bg-[#ffd633] amber-glow"
              >
                Ver Produtos
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/categoria/lubrificantes"
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.05] px-7 py-3.5 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/[0.08]"
              >
                Lubrificantes
              </Link>
            </div>
          </div>

          {/* Card de preço + indicadores no canto inferior direito da imagem */}
          <div className="mt-auto flex items-end justify-between gap-4 pt-10">
            <div className="hidden md:block" />
            <div className="flex flex-col items-end gap-4">
              <div className="inline-flex items-center justify-between gap-6 rounded-2xl bg-[#0a0a0a]/85 px-5 py-4 shadow-2xl ring-1 ring-white/[0.08] backdrop-blur-xl">
                <div className="min-w-0 text-right">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#f5c518]">{carouselImages[active].brand}</span>
                  <p className="truncate text-sm font-bold text-white">{carouselImages[active].name}</p>
                </div>
                <span className="text-lg font-extrabold text-white">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(carouselImages[active].price)}
                </span>
              </div>

              {/* Indicadores */}
              <div className="flex items-center gap-2">
                {carouselImages.map((product, index) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`Ver ${product.name}`}
                    className={`h-1.5 rounded-full transition-all ${
                      index === active ? 'w-8 bg-[#f5c518]' : 'w-1.5 bg-white/20 hover:bg-white/40'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#0a0a0a]">
        <div className="mx-auto max-w-7xl px-5 py-16">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map(cat => (
              <Link
                key={cat.slug}
                to={`/categoria/${cat.slug}`}
                className="group relative flex flex-col items-center rounded-2xl bg-[#151517] p-6 text-center border border-white/[0.06] hover:border-[#f5c518]/40 hover:shadow-xl hover:shadow-black/30 transition-all duration-300"
              >
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-white/[0.05] group-hover:bg-[#f5c518]/10 transition">
                  <img src={cat.image} alt={cat.name} className="w-10 h-10 object-contain" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-white">{cat.name}</h3>
                <p className="mt-1 text-xs text-white/50 line-clamp-2">{cat.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#0b0b0c]">
        <div className="mx-auto max-w-7xl px-5 py-16">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Produtos em Destaque</h2>
              <p className="text-sm text-white/50 mt-1">Os mais vendidos da semana</p>
            </div>
            <Link to="/produtos" className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-[#f5c518] hover:text-[#ffd633] transition">
              Ver todos <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#0a0a0a]">
        <div className="mx-auto max-w-7xl px-5 py-16">
          <div className="grid md:grid-cols-3 gap-6">
            {bestsellers.map(product => (
              <Link
                key={product.id}
                to={`/produto/${product.id}`}
                className="relative flex items-center gap-4 rounded-2xl bg-[#151517] p-5 border border-white/[0.06] hover:border-[#f5c518]/40 hover:shadow-lg transition group"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-16 h-16 rounded-lg object-cover bg-white/[0.03]"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#f5c518]">{product.brand}</span>
                  <p className="text-sm font-semibold text-white truncate group-hover:text-[#f5c518] transition">{product.name}</p>
                  <p className="text-lg font-extrabold text-white mt-1">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}</p>
                </div>
                <ChevronRight size={18} className="text-white/30 group-hover:text-[#f5c518] transition" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
