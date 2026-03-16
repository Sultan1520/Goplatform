import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { productsAPI, categoriesAPI } from '../services/api'
import ProductCard from '../components/ProductCard'
import Loader from '../components/Loader'

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      productsAPI.list({ limit: 8, page: 1 }),
      categoriesAPI.getAll(),
    ])
      .then(([pRes, cRes]) => {
        setProducts(pRes.data.data?.products || [])
        setCategories(cRes.data.data || [])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-950 via-slate-900 to-slate-950 rounded-2xl p-10 text-center border border-violet-900/50">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-900/20 via-transparent to-transparent" />
        <div className="relative">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-violet-300 to-pink-300 bg-clip-text text-transparent">
            Добро пожаловать в ShopGo
          </h1>
          <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
            Качественные товары по отличным ценам. Built with Go + React.
          </p>
          <Link to="/products" className="inline-block bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-3 rounded-xl transition-all duration-200 shadow-lg shadow-violet-900/50">
            Перейти в магазин →
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section>
        <h2 className="text-2xl font-bold text-slate-100 mb-5">Категории</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {categories.map(cat => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              className="card p-4 text-center hover:border-violet-700 transition-all group"
            >
              <div className="text-2xl mb-2">🛍️</div>
              <p className="text-sm font-medium text-slate-400 group-hover:text-violet-400 transition-colors">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold text-slate-100">Популярные товары</h2>
          <Link to="/products" className="text-violet-400 hover:text-violet-300 text-sm font-medium transition-colors">
            Все товары →
          </Link>
        </div>
        {loading ? (
          <Loader className="py-12" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </div>
  )
}
