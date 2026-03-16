import { Link } from 'react-router-dom'
import { formatPrice } from '../utils/format'

const statusColors = {
  pending:    'bg-yellow-950 text-yellow-400 border border-yellow-800',
  processing: 'bg-blue-950 text-blue-400 border border-blue-800',
  completed:  'bg-emerald-950 text-emerald-400 border border-emerald-800',
  cancelled:  'bg-red-950 text-red-400 border border-red-800',
}

export default function OrderCard({ order }) {
  return (
    <Link to={`/orders/${order.id}`} className="card p-5 hover:border-slate-600 transition-colors block">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-slate-100">Заказ #{order.id}</p>
          <p className="text-sm text-slate-500 mt-0.5">
            {new Date(order.created_at).toLocaleDateString('ru-KZ', {
              year: 'numeric', month: 'short', day: 'numeric'
            })}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColors[order.status] || 'bg-slate-800 text-slate-400'}`}>
            {order.status}
          </span>
          <span className="font-bold text-violet-400">{formatPrice(order.total_price)}</span>
        </div>
      </div>
    </Link>
  )
}
