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
      <section className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-10 text-white text-center">
        <h1 className="text-4xl font-bold mb-4">Welcome to ShopGo</h1>
        <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
          Discover quality products at great prices. Built with Go + React.
        </p>
        <Link to="/products" className="inline-block bg-white text-blue-700 font-semibold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors">
          Shop Now →
        </Link>
      </section>

      {/* Categories */}
      <section>
        <h2 className="text-2xl font-bold text-gray-900 mb-5">Shop by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {categories.map(cat => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              className="card p-4 text-center hover:shadow-md transition-shadow group"
            >
              <div className="text-2xl mb-2">🛍️</div>
              <p className="text-sm font-medium text-gray-700 group-hover:text-blue-600">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
          <Link to="/products" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            View all →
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
