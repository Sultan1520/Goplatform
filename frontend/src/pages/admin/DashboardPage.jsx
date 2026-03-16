import { Link } from 'react-router-dom'

const cards = [
  { title: 'Товары', description: 'Управление каталогом товаров', icon: '📦', to: '/admin/products' },
  { title: 'Категории', description: 'Организация категорий', icon: '🏷️', to: '/admin/categories' },
]

export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 mb-2">Панель администратора</h1>
      <p className="text-slate-500 mb-8">Управление магазином</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map(c => (
          <Link key={c.to} to={c.to} className="card p-6 hover:border-violet-700 transition-all group">
            <div className="text-3xl mb-3">{c.icon}</div>
            <h2 className="font-semibold text-slate-100 group-hover:text-violet-400 transition-colors">{c.title}</h2>
            <p className="text-sm text-slate-500 mt-1">{c.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
