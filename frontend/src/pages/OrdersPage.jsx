import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ordersAPI } from '../services/api'
import OrderCard from '../components/OrderCard'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'
import { formatPrice } from '../utils/format'

export function OrdersListPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    ordersAPI.getAll()
      .then(res => setOrders(res.data.data || []))
      .catch(() => setError('Не удалось загрузить заказы'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader className="py-24" />

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 mb-6">Мои заказы</h1>
      <ErrorMessage message={error} className="mb-4" />
      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="Заказов пока нет"
          description="Оформите первый заказ"
          action={<Link to="/products" className="btn-primary">Перейти в магазин</Link>}
        />
      ) : (
        <div className="space-y-3 max-w-2xl">
          {orders.map(o => <OrderCard key={o.id} order={o} />)}
        </div>
      )}
    </div>
  )
}

export function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const statusColors = {
    pending:    'bg-yellow-950 text-yellow-400 border border-yellow-800',
    processing: 'bg-blue-950 text-blue-400 border border-blue-800',
    completed:  'bg-emerald-950 text-emerald-400 border border-emerald-800',
    cancelled:  'bg-red-950 text-red-400 border border-red-800',
  }

  useEffect(() => {
    ordersAPI.getById(id)
      .then(res => setOrder(res.data.data))
      .catch(() => setError('Заказ не найден'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Loader className="py-24" />
  if (error || !order) return (
    <div className="py-16 text-center">
      <ErrorMessage message={error || 'Заказ не найден'} className="inline-block mb-4" />
      <br />
      <Link to="/orders" className="text-violet-400 hover:text-violet-300 transition-colors">← Назад к заказам</Link>
    </div>
  )

  return (
    <div className="max-w-2xl">
      <Link to="/orders" className="text-sm text-violet-400 hover:text-violet-300 mb-6 block transition-colors">
        ← Назад к заказам
      </Link>
      <div className="card p-6 space-y-5">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Заказ #{order.id}</h1>
            <p className="text-sm text-slate-500 mt-1">
              {new Date(order.created_at).toLocaleDateString('ru-KZ', {
                year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${statusColors[order.status] || 'bg-slate-800 text-slate-400'}`}>
            {order.status}
          </span>
        </div>

        <div className="border-t border-slate-700 pt-4 space-y-3">
          <h2 className="font-semibold text-slate-300">Товары</h2>
          {(order.items || []).map(item => (
            <div key={item.id} className="flex items-center gap-3">
              {item.product?.image_url && (
                <img src={item.product.image_url} alt={item.product.name} className="w-12 h-12 rounded-lg object-cover bg-slate-800" />
              )}
              <div className="flex-1">
                <p className="font-medium text-slate-100">{item.product?.name || `Товар #${item.product_id}`}</p>
                <p className="text-sm text-slate-500">{item.quantity} шт × {formatPrice(item.price)}</p>
              </div>
              <span className="font-semibold text-slate-100">{formatPrice(item.quantity * item.price)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-700 pt-4 flex justify-between font-bold text-lg">
          <span className="text-slate-100">Итого</span>
          <span className="text-violet-400">{formatPrice(order.total_price)}</span>
        </div>
      </div>
    </div>
  )
}
