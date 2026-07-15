import { products } from '@/data/products'
import { useCart } from '@/context/CartContext'
import { formatBRL } from '@/lib/format'
import { CheckCircle, ChevronLeft, Minus, Package, Plus, ShoppingCart, Star, Truck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useState } from 'react'
import toast from 'react-hot-toast'
import ProductCard from '@/components/ProductCard'

function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { addItem, items } = useCart()
  const [qty, setQty] = useState(1)
  const product = products.find(p => p.id === id)

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Package size={48} className="text-white/30" />
        <h1 className="text-xl font-bold text-white">Produto não encontrado</h1>
        <Link to="/produtos" className="text-sm text-[#f5c518] hover:text-[#ffd633] transition">
          Ver todos os produtos
        </Link>
      </div>
    )
  }

  const cartItem = items.find(i => i.id === product.id)
  const relatedProducts = products.filter(
    p => p.categorySlug === product.categorySlug && p.id !== product.id,
  ).slice(0, 4)

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) addItem(product)
    toast.success(`${qty > 1 ? `${qty}x ` : ''}${product.name} adicionado ao carrinho!`)
    setQty(1)
  }

  return (
    <div>
      <div className="bg-[#0a0a0a] border-b border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-5 py-4">
          <Link to="/produtos" className="inline-flex items-center gap-1 text-sm text-white/40 hover:text-[#f5c518] transition">
            <ChevronLeft size={16} />
            Voltar para produtos
          </Link>
        </div>
      </div>

      <section className="bg-[#0b0b0c]">
        <div className="mx-auto max-w-7xl px-5 py-10">
          <div className="grid md:grid-cols-2 gap-10">
            <div className="flex flex-col gap-3">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-white/[0.03] border border-white/[0.06]">
                {product.badge && (
                  <span className="absolute top-4 left-4 z-10 rounded-full bg-[#f5c518] px-3 py-1.5 text-xs font-bold text-[#0a0a0a] shadow-sm">
                    {product.badge}
                  </span>
                )}
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="grid grid-cols-4 gap-3">
                {[0, 1, 2, 3].map(i => (
                  <button
                    key={i}
                    type="button"
                    className="aspect-square rounded-xl overflow-hidden bg-white/[0.03] border border-white/[0.06] hover:border-[#f5c518]/40 transition"
                    aria-label={`Ver imagem ${i + 1}`}
                  >
                    <img src={product.image} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#f5c518]">{product.brand}</span>
              <h1 className="mt-2 font-display text-2xl md:text-3xl font-bold text-white">{product.name}</h1>

              <div className="mt-3 flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  <Star size={15} className="fill-amber-400 text-amber-400" />
                  <span className="text-sm font-semibold text-white">{product.rating.toFixed(1)}</span>
                </div>
                <span className="text-sm text-white/50">({product.reviews} avaliações)</span>
              </div>

              <div className="mt-6 flex items-baseline gap-3">
                {product.oldPrice && (
                  <span className="text-lg text-white/40 line-through">{formatBRL(product.oldPrice)}</span>
                )}
                <span className="text-3xl font-extrabold text-white">{formatBRL(product.price)}</span>
              </div>
              <p className="text-xs text-white/50 mt-1">à vista no Pix / Boleto</p>

              <div className="mt-4 flex items-center gap-2 text-sm">
                {product.inStock ? (
                  <>
                    <CheckCircle size={16} className="text-green-400" />
                    <span className="text-green-400 font-medium">Em estoque</span>
                  </>
                ) : (
                  <>
                    <Package size={16} className="text-red-400" />
                    <span className="text-red-400 font-medium">Fora de estoque</span>
                  </>
                )}
              </div>

              <div className="mt-6 flex items-center gap-2 text-xs text-white/45">
                <Truck size={14} />
                Entrega para Imperatriz-MA e região
              </div>

              <div className="mt-6 flex gap-3">
                <div className="flex items-center rounded-full border border-white/[0.1] bg-white/[0.05]">
                  <button
                    type="button"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    className="flex h-11 w-11 items-center justify-center text-white/60 hover:text-[#f5c518] transition disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Diminuir quantidade"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-white">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty(q => q + 1)}
                    className="flex h-11 w-11 items-center justify-center text-white/60 hover:text-[#f5c518] transition"
                    aria-label="Aumentar quantidade"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAdd}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#f5c518] px-6 py-3.5 text-sm font-bold text-[#0a0a0a] hover:bg-[#ffd633] disabled:bg-white/[0.06] disabled:text-white/30 disabled:cursor-not-allowed transition shadow-lg shadow-[#f5c518]/25"
                >
                  <ShoppingCart size={18} />
                  Adicionar ao Carrinho
                </button>
              </div>
              {cartItem && (
                <p className="mt-3 text-sm text-white/50">
                  {cartItem.quantity} unidade(s) no carrinho
                </p>
              )}

              <div className="mt-8">
                <h3 className="text-sm font-semibold text-white mb-2">Descrição</h3>
                <p className="text-sm text-white/50 leading-relaxed">{product.description}</p>
              </div>

              {product.specs.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-white mb-3">Especificações</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {product.specs.map((spec, i) => (
                      <div key={i} className="rounded-lg bg-white/[0.05] border border-white/[0.1] px-4 py-3">
                        <span className="text-xs text-white/50">{spec.label}</span>
                        <p className="text-sm font-medium text-white mt-0.5">{spec.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="bg-[#0a0a0a]">
          <div className="mx-auto max-w-7xl px-5 py-16">
            <h2 className="font-display text-xl font-bold text-white mb-8">Produtos Relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default ProductDetail
