import { useCart } from '../hooks/useCart'
import { useState } from 'react'

export default function CartItemCard({ item }) {
  const { updateItem, removeItem } = useCart()
  const [loading, setLoading] = useState(false)

  const handleQty = async (qty) => {
    if (qty < 1) return
    setLoading(true)
    try { await updateItem(item.id, qty) }
    finally { setLoading(false) }
  }

  const handleRemove = async () => {
    setLoading(true)
    try { await removeItem(item.id) }
    finally { setLoading(false) }
  }

  const product = item.product || {}

  return (
    <div className="card p-4 flex gap-4 items-start">
      <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-gray-900 truncate">{product.name}</h3>
        <p className="text-blue-600 font-semibold mt-1">${product.price?.toFixed(2)}</p>

        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={() => handleQty(item.quantity - 1)}
            disabled={loading || item.quantity <= 1}
            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
          >
            −
          </button>
          <span className="w-8 text-center font-medium">{item.quantity}</span>
          <button
            onClick={() => handleQty(item.quantity + 1)}
            disabled={loading}
            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <span className="font-bold text-gray-900">
          ${((product.price || 0) * item.quantity).toFixed(2)}
        </span>
        <button
          onClick={handleRemove}
          disabled={loading}
          className="text-sm text-red-500 hover:text-red-700"
        >
          Remove
        </button>
      </div>
    </div>
  )
}
