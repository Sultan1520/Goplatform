import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../hooks/useCart'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-xl font-bold bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
            ShopGo
          </Link>

          <div className="flex items-center gap-6">
            <NavLink to="/products" className={({ isActive }) =>
              `text-sm font-medium transition-colors ${isActive ? 'text-violet-400' : 'text-slate-400 hover:text-slate-100'}`
            }>
              Товары
            </NavLink>

            {user ? (
              <>
                <NavLink to="/cart" className={({ isActive }) =>
                  `relative text-sm font-medium transition-colors ${isActive ? 'text-violet-400' : 'text-slate-400 hover:text-slate-100'}`
                }>
                  Корзина
                  {count > 0 && (
                    <span className="absolute -top-2 -right-3 bg-violet-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                      {count > 9 ? '9+' : count}
                    </span>
                  )}
                </NavLink>
                <NavLink to="/orders" className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${isActive ? 'text-violet-400' : 'text-slate-400 hover:text-slate-100'}`
                }>
                  Заказы
                </NavLink>
                {user.role === 'admin' && (
                  <NavLink to="/admin" className={({ isActive }) =>
                    `text-sm font-medium transition-colors ${isActive ? 'text-violet-400' : 'text-slate-400 hover:text-slate-100'}`
                  }>
                    Админ
                  </NavLink>
                )}
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-500">{user.name}</span>
                  <button onClick={handleLogout} className="text-sm text-red-400 hover:text-red-300 font-medium transition-colors">
                    Выйти
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-sm font-medium text-slate-400 hover:text-slate-100 transition-colors">Войти</Link>
                <Link to="/register" className="btn-primary text-sm py-1.5">Регистрация</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
