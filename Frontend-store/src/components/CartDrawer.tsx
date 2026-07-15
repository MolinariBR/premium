import { useCart } from '@/context/CartContext'
import { formatBRL } from '@/lib/format'
import { AnimatePresence, motion } from 'framer-motion'
import {Minus, Plus, ShoppingBag, Trash2, X} from 'lucide-react'

export default function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotal, clearCart } = useCart()

  const handleCheckout = () => {
    const lines = items.map(
      i => `• ${i.quantity}x ${i.name} (${i.brand}) - ${formatBRL(i.price * i.quantity)}`,
    )
    const message =
      `Olá Premium Lub! Gostaria de finalizar o pedido:\n\n` +
      lines.join('\n') +
      `\n\n*Total:* ${formatBRL(subtotal)}`
    const url = `https://wa.me/5599988557318?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    clearCart()
    closeCart()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-[#0a0a0a] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <ShoppingBag size={20} className="text-[#f5c518]" />
                Meu Carrinho
              </h2>
              <button type="button" onClick={closeCart} className="text-white/40 hover:text-white transition" aria-label="Fechar">
                <X size={22} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-white/[0.05]">
                  <ShoppingBag size={28} className="text-white/40" />
                </div>
                <p className="text-white/70 font-medium">Seu carrinho está vazio</p>
                <p className="text-sm text-white/40">Adicione produtos para continuar.</p>
                <button
                  type="button"
                  onClick={closeCart}
                  className="mt-2 rounded-lg bg-white/[0.08] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#f5c518] hover:text-[#0a0a0a] transition"
                >
                  Explorar produtos
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                  {items.map(item => (
                    <div key={item.id} className="flex gap-3">
                      <img src={item.image} alt={item.name} className="h-20 w-20 shrink-0 rounded-lg border border-white/[0.06] object-cover" />
                      <div className="flex flex-1 flex-col">
                        <p className="line-clamp-2 text-sm font-semibold text-white">{item.name}</p>
                        <p className="text-xs text-white/40">{item.brand}</p>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center rounded-lg border border-white/[0.1]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="flex h-7 w-7 items-center justify-center text-white/60 hover:text-[#f5c518] transition"
                              aria-label="Diminuir"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-7 text-center text-sm font-semibold text-white">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="flex h-7 w-7 items-center justify-center text-white/60 hover:text-[#f5c518] transition"
                              aria-label="Aumentar"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-white">{formatBRL(item.price * item.quantity)}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="self-start text-white/30 hover:text-red-400 transition"
                        aria-label="Remover"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="border-t border-white/[0.06] px-5 py-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Subtotal</span>
                    <span className="text-xl font-extrabold text-white">{formatBRL(subtotal)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="w-full rounded-lg bg-[#f5c518] py-3.5 text-sm font-bold text-[#0a0a0a] hover:bg-[#ffd633] transition shadow-lg shadow-[#f5c518]/30"
                  >
                    Finalizar Compra
                  </button>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="w-full text-center text-sm font-medium text-white/40 hover:text-white transition"
                  >
                    Continuar comprando
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
