import { useState } from 'react'
import { formatPrice } from '../utils/format'

export default function CartItemCard({ item, onUpdate, onRemove }) {
  const [loading, setLoading] = useState(false)

  const handleQty = async (qty) => {
    if (qty < 1) return
    setLoading(true)
    try { await onUpdate(item.id, qty) }
    finally { setLoading(false) }
  }

  const handleRemove = async () => {
    setLoading(true)
    try { await onRemove(item.id) }
    finally { setLoading(false) }
  }

  const product = item.product || {}

  return (
    <div className="card p-4 flex gap-4 items-start">
      <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-800 flex-shrink-0">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-slate-100 truncate">{product.name}</h3>
        <p className="text-violet-400 font-semibold mt-1">{formatPrice(product.price || 0)}</p>

        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={() => handleQty(item.quantity - 1)}
            disabled={loading || item.quantity <= 1}
            className="w-8 h-8 rounded-full border border-slate-700 bg-slate-800 text-slate-300 flex items-center justify-center hover:bg-slate-700 disabled:opacity-40 transition-colors"
          >
            −
          </button>
          <span className="w-8 text-center font-medium text-slate-100">{item.quantity}</span>
          <button
            onClick={() => handleQty(item.quantity + 1)}
            disabled={loading}
            className="w-8 h-8 rounded-full border border-slate-700 bg-slate-800 text-slate-300 flex items-center justify-center hover:bg-slate-700 disabled:opacity-40 transition-colors"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <span className="font-bold text-slate-100">
          {formatPrice((product.price || 0) * item.quantity)}
        </span>
        <button
          onClick={handleRemove}
          disabled={loading}
          className="text-sm text-red-400 hover:text-red-300 transition-colors"
        >
          Удалить
        </button>
      </div>
    </div>
  )
}
