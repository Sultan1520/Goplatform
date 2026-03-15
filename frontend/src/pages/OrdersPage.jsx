import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ordersAPI } from '../services/api'
import OrderCard from '../components/OrderCard'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'

export function OrdersListPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    ordersAPI.getAll()
      .then(res => setOrders(res.data.data || []))
      .catch(() => setError('Failed to load orders'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader className="py-24" />

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Orders</h1>
      <ErrorMessage message={error} className="mb-4" />
      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No orders yet"
          description="Place your first order to see it here"
          action={<Link to="/products" className="btn-primary">Shop Now</Link>}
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
    pending:    'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    completed:  'bg-green-100 text-green-800',
    cancelled:  'bg-red-100 text-red-800',
  }

  useEffect(() => {
    ordersAPI.getById(id)
      .then(res => setOrder(res.data.data))
      .catch(() => setError('Order not found'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Loader className="py-24" />
  if (error || !order) return (
    <div className="py-16 text-center">
      <ErrorMessage message={error || 'Order not found'} className="inline-block mb-4" />
      <br />
      <Link to="/orders" className="text-blue-600 hover:underline">Back to orders</Link>
    </div>
  )

  return (
    <div className="max-w-2xl">
      <Link to="/orders" className="text-sm text-blue-600 hover:underline mb-6 block">
        ← Back to orders
      </Link>
      <div className="card p-6 space-y-5">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Order #{order.id}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {new Date(order.created_at).toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${statusColors[order.status] || 'bg-gray-100'}`}>
            {order.status}
          </span>
        </div>

        <div className="border-t pt-4 space-y-3">
          <h2 className="font-semibold text-gray-700">Items</h2>
          {(order.items || []).map(item => (
            <div key={item.id} className="flex items-center gap-3">
              {item.product?.image_url && (
                <img src={item.product.image_url} alt={item.product.name} className="w-12 h-12 rounded-lg object-cover" />
              )}
              <div className="flex-1">
                <p className="font-medium text-gray-900">{item.product?.name || `Product #${item.product_id}`}</p>
                <p className="text-sm text-gray-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
              </div>
              <span className="font-semibold">${(item.quantity * item.price).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="border-t pt-4 flex justify-between font-bold text-lg">
          <span>Total</span>
          <span className="text-blue-600">${order.total_price.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}
