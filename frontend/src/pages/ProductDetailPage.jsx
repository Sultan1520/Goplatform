import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { productsAPI } from '../services/api'
import { useCart } from '../hooks/useCart'
import { useAuth } from '../context/AuthContext'
import Loader from '../components/Loader'
import ErrorMessage from '../components/ErrorMessage'
import { formatPrice } from '../utils/format'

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
      .catch(() => setError('Товар не найден'))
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
      setError(e.response?.data?.error || 'Не удалось добавить в корзину')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <Loader className="py-24" />
  if (error || !product) return (
    <div className="py-16 text-center">
      <ErrorMessage message={error || 'Товар не найден'} className="inline-block mb-4" />
      <br />
      <Link to="/products" className="text-violet-400 hover:text-violet-300 transition-colors">← Назад к товарам</Link>
    </div>
  )

  return (
    <div>
      <Link to="/products" className="text-sm text-violet-400 hover:text-violet-300 mb-6 block transition-colors">
        ← Назад к товарам
      </Link>
      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square rounded-2xl overflow-hidden bg-slate-800">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">📦</div>
          )}
        </div>

        <div className="space-y-5">
          {product.category && (
            <span className="text-sm text-violet-400 bg-violet-950 border border-violet-800 px-3 py-1 rounded-full font-medium">
              {product.category.name}
            </span>
          )}
          <h1 className="text-3xl font-bold text-slate-100">{product.name}</h1>
          <p className="text-3xl font-bold text-violet-400">{formatPrice(product.price)}</p>
          <p className="text-slate-400 leading-relaxed">{product.description || 'Описание отсутствует.'}</p>

          <div className={`text-sm font-medium ${product.stock > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {product.stock > 0 ? `✓ В наличии (${product.stock} шт)` : '✗ Нет в наличии'}
          </div>

          {product.stock > 0 && (
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-slate-400">Количество:</label>
              <div className="flex items-center border border-slate-700 bg-slate-800 rounded-lg overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-slate-700 text-slate-300 transition-colors">−</button>
                <span className="px-4 py-2 font-medium border-x border-slate-700 text-slate-100">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="px-3 py-2 hover:bg-slate-700 text-slate-300 transition-colors">+</button>
              </div>
            </div>
          )}

          <button
            onClick={handleAddToCart}
            disabled={adding || product.stock === 0}
            className={`w-full py-3 rounded-xl font-semibold text-base transition-all ${
              added ? 'bg-emerald-600 text-white' : 'btn-primary'
            }`}
          >
            {adding ? 'Добавляем...' : added ? '✓ Добавлено в корзину!' : 'В корзину'}
          </button>

          {added && (
            <Link to="/cart" className="block text-center text-violet-400 hover:text-violet-300 text-sm transition-colors">
              Перейти в корзину →
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
