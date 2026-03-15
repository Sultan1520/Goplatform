import { Link } from 'react-router-dom'

const cards = [
  { title: 'Products', description: 'Manage your product catalog', icon: '📦', to: '/admin/products' },
  { title: 'Categories', description: 'Organize product categories', icon: '🏷️', to: '/admin/categories' },
]

export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
      <p className="text-gray-500 mb-8">Manage your store</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map(c => (
          <Link key={c.to} to={c.to} className="card p-6 hover:shadow-md transition-shadow group">
            <div className="text-3xl mb-3">{c.icon}</div>
            <h2 className="font-semibold text-gray-900 group-hover:text-blue-600">{c.title}</h2>
            <p className="text-sm text-gray-500 mt-1">{c.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
