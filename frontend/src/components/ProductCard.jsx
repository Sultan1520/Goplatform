import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../hooks/useCart'
import { useState } from 'react'
import { formatPrice } from '../utils/format'

export default function ProductCard({ product }) {
  const { user } = useAuth()
  const { addItem } = useCart()
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)

  const handleAddToCart = async (e) => {
    e.preventDefault()
    if (!user) { window.location.href = '/login'; return }
    setAdding(true)
    try {
      await addItem(product.id, 1)
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
    } catch {
      // silently fail
    } finally {
      setAdding(false)
    }
  }

  return (
    <Link to={`/products/${product.id}`} className="card group hover:border-slate-600 transition-all duration-200">
      <div className="aspect-square overflow-hidden rounded-t-xl bg-slate-800">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={e => { e.target.src = 'https://via.placeholder.com/400x400?text=No+Image' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600 text-4xl">📦</div>
        )}
      </div>
      <div className="p-4">
        {product.category && (
          <span className="text-xs font-medium text-violet-400 bg-violet-950 border border-violet-800 px-2 py-0.5 rounded-full">
            {product.category.name}
          </span>
        )}
        <h3 className="font-semibold text-slate-100 mt-2 mb-1 line-clamp-2">{product.name}</h3>
        <div className="flex items-center justify-between mt-3">
          <span className="text-lg font-bold text-violet-400">{formatPrice(product.price)}</span>
          <span className={`text-xs ${product.stock > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {product.stock > 0 ? `${product.stock} шт` : 'Нет в наличии'}
          </span>
        </div>
        <button
          onClick={handleAddToCart}
          disabled={adding || product.stock === 0}
          className={`mt-3 w-full py-2 rounded-lg text-sm font-medium transition-all ${
            added ? 'bg-emerald-600 text-white' : 'btn-primary'
          }`}
        >
          {adding ? 'Добавляем...' : added ? '✓ Добавлено!' : 'В корзину'}
        </button>
      </div>
    </Link>
  )
}
