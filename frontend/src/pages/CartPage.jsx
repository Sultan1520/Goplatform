import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { ordersAPI } from '../services/api'
import { useCart } from '../hooks/useCart'
import CartItemCard from '../components/CartItemCard'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'

export default function CartPage() {
  const { items, loading, total, refetch } = useCart()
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
      setError(e.response?.data?.error || 'Failed to place order')
    } finally {
      setPlacing(false)
    }
  }

  if (loading) return <Loader className="py-24" />

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h1>
      <ErrorMessage message={error} className="mb-4" />

      {items.length === 0 ? (
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          description="Start shopping to add items to your cart"
          action={<Link to="/products" className="btn-primary">Browse Products</Link>}
        />
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-3">
            {items.map(item => <CartItemCard key={item.id} item={item} />)}
          </div>

          <div className="card p-6 h-fit sticky top-24 space-y-4">
            <h2 className="font-semibold text-lg text-gray-900">Order Summary</h2>
            <div className="space-y-2 text-sm text-gray-600">
              {items.map(item => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.product?.name} × {item.quantity}</span>
                  <span>${((item.product?.price || 0) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 flex justify-between font-bold text-gray-900">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={placing}
              className="btn-primary w-full py-3"
            >
              {placing ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
