import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { ordersAPI } from '../services/api'
import { useCart } from '../hooks/useCart'
import CartItemCard from '../components/CartItemCard'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'
import { formatPrice } from '../utils/format'

export default function CartPage() {
  const { items, loading, total, refetch, updateItem, removeItem } = useCart()
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const handleCheckout = async () => {
    setPlacing(true)
    setError(null)
    try {
      const res = await ordersAPI.create()
      await refetch()
      navigate(`/orders/${res.data.data.id}`)
    } catch (e) {
      setError(e.response?.data?.error || 'Не удалось оформить заказ')
    } finally {
      setPlacing(false)
    }
  }

  if (loading) return <Loader className="py-24" />

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 mb-6">Корзина</h1>
      <ErrorMessage message={error} className="mb-4" />

      {items.length === 0 ? (
        <EmptyState
          icon="🛒"
          title="Корзина пуста"
          description="Добавьте товары из каталога"
          action={<Link to="/products" className="btn-primary">Перейти к товарам</Link>}
        />
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-3">
            {items.map(item => (
              <CartItemCard key={item.id} item={item} onUpdate={updateItem} onRemove={removeItem} />
            ))}
          </div>

          <div className="card p-6 h-fit sticky top-24 space-y-4">
            <h2 className="font-semibold text-lg text-slate-100">Итого</h2>
            <div className="space-y-2 text-sm text-slate-400">
              {items.map(item => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.product?.name} × {item.quantity}</span>
                  <span>{formatPrice((item.product?.price || 0) * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-700 pt-4 flex justify-between font-bold text-slate-100">
              <span>К оплате</span>
              <span className="text-violet-400">{formatPrice(total)}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={placing}
              className="btn-primary w-full py-3"
            >
              {placing ? 'Оформляем...' : 'Оформить заказ'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
