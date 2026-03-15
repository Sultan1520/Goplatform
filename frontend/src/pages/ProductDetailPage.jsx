import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { productsAPI } from '../services/api'
import { useCart } from '../hooks/useCart'
import { useAuth } from '../context/AuthContext'
import Loader from '../components/Loader'
import ErrorMessage from '../components/ErrorMessage'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    productsAPI.getById(id)
      .then(res => setProduct(res.data.data))
      .catch(() => setError('Product not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = async () => {
    if (!user) { window.location.href = '/login'; return }
    setAdding(true)
    try {
      await addItem(product.id, qty)
      setAdded(true)
      setTimeout(() => setAdded(false), 3000)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to add to cart')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <Loader className="py-24" />
  if (error || !product) return (
    <div className="py-16 text-center">
      <ErrorMessage message={error || 'Product not found'} className="inline-block mb-4" />
      <br />
      <Link to="/products" className="text-blue-600 hover:underline">Back to products</Link>
    </div>
  )

  return (
    <div>
      <Link to="/products" className="text-sm text-blue-600 hover:underline mb-6 block">
        ← Back to products
      </Link>
      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">📦</div>
          )}
        </div>

        <div className="space-y-5">
          {product.category && (
            <span className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full font-medium">
              {product.category.name}
            </span>
          )}
          <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
          <p className="text-3xl font-bold text-blue-600">${product.price.toFixed(2)}</p>
          <p className="text-gray-600 leading-relaxed">{product.description || 'No description available.'}</p>

          <div className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
            {product.stock > 0 ? `✓ In stock (${product.stock} available)` : '✗ Out of stock'}
          </div>

          {product.stock > 0 && (
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-gray-700">Quantity:</label>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-gray-50">−</button>
                <span className="px-4 py-2 font-medium border-x border-gray-200">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="px-3 py-2 hover:bg-gray-50">+</button>
              </div>
            </div>
          )}

          <button
            onClick={handleAddToCart}
            disabled={adding || product.stock === 0}
            className={`w-full py-3 rounded-xl font-semibold text-base transition-colors ${
              added ? 'bg-green-500 text-white' : 'btn-primary'
            }`}
          >
            {adding ? 'Adding...' : added ? '✓ Added to Cart!' : 'Add to Cart'}
          </button>

          {added && (
            <Link to="/cart" className="block text-center text-blue-600 hover:underline text-sm">
              View cart →
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
