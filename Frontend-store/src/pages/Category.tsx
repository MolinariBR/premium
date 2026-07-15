import { categories, products } from '@/data/products'
import ProductCard from '@/components/ProductCard'
import { Package } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

function Category() {
  const { slug } = useParams<{ slug: string }>()
  const category = categories.find(c => c.slug === slug)
  const categoryProducts = products.filter(p => p.categorySlug === slug)

  if (!category) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Package size={48} className="text-white/30" />
        <h1 className="text-xl font-bold text-white">Categoria não encontrada</h1>
        <Link to="/produtos" className="text-sm text-[#f5c518] hover:text-[#ffd633] transition">
          Ver todos os produtos
        </Link>
      </div>
    )
  }

  return (
    <div>
      <section className="bg-[#0a0a0a]">
        <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-[#f5c518]/10 shrink-0">
              <img src={category.image} alt={category.name} className="w-8 h-8 object-contain" />
            </div>
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-white">{category.name}</h1>
              <p className="text-sm text-white/50 mt-0.5">{category.description}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#0b0b0c] min-h-[50vh]">
        <div className="mx-auto max-w-7xl px-5 py-10">
          {categoryProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Package size={40} className="text-white/30" />
              <p className="text-white/50">Nenhum produto encontrado nesta categoria.</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-white/50 mb-6">{categoryProducts.length} produto(s) encontrado(s)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {categoryProducts.map(product => (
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

export default Category
