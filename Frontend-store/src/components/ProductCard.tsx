import type { Product } from '@/data/products'
import { useCart } from '@/context/CartContext'
import { formatBRL } from '@/lib/format'
import {Plus, Star} from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl bg-[#151517] border border-white/[0.06] hover:border-[#f5c518]/40 hover:shadow-xl hover:shadow-black/30 transition-all duration-300">
      {product.badge && (
        <span className="absolute top-3 left-3 z-10 rounded-full bg-[#f5c518] px-2.5 py-1 text-[11px] font-bold text-[#0a0a0a] shadow-sm">
          {product.badge}
        </span>
      )}
      {!product.inStock && (
        <span className="absolute top-3 right-3 z-10 rounded-full bg-[#0a0a0a] px-2.5 py-1 text-[11px] font-semibold text-white/70">
          Esgotado
        </span>
      )}

      <Link to={`/produto/${product.id}`} className="relative block aspect-square overflow-hidden bg-white/[0.03]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#f5c518]">{product.brand}</span>
        <Link to={`/produto/${product.id}`} className="mt-1 line-clamp-2 text-sm font-semibold text-white hover:text-[#f5c518] transition min-h-[2.5rem]">
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1">
          <Star size={13} className="fill-amber-400 text-amber-400" />
          <span className="text-xs font-medium text-white/70">{product.rating.toFixed(1)}</span>
          <span className="text-xs text-white/40">({product.reviews})</span>
        </div>

        <div className="mt-auto pt-3">
          {product.oldPrice && (
            <span className="text-xs text-white/40 line-through">{formatBRL(product.oldPrice)}</span>
          )}
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-lg font-extrabold text-white">{formatBRL(product.price)}</p>
              <p className="text-[11px] text-white/45">à vista no Pix</p>
            </div>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => addItem(product)}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/[0.08] text-white hover:bg-[#f5c518] hover:text-[#0a0a0a] disabled:bg-white/[0.04] disabled:text-white/30 disabled:cursor-not-allowed transition"
              aria-label="Adicionar ao carrinho"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
