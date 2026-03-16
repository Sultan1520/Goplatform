import { useEffect, useState } from 'react'
import { categoriesAPI } from '../../services/api'
import Loader from '../../components/Loader'
import ErrorMessage from '../../components/ErrorMessage'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState(null)

  const load = () => {
    setLoading(true)
    categoriesAPI.getAll()
      .then(res => setCategories(res.data.data || []))
      .catch(() => setError('Не удалось загрузить категории'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleCreate = async e => {
    e.preventDefault()
    if (!newName.trim()) return
    setCreating(true)
    setCreateError(null)
    try {
      await categoriesAPI.create({ name: newName.trim() })
      setNewName('')
      load()
    } catch (e) {
      setCreateError(e.response?.data?.error || 'Не удалось создать категорию')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 mb-6">Категории</h1>

      <div className="card p-5 mb-6 max-w-md">
        <h2 className="font-semibold text-slate-300 mb-3">Добавить категорию</h2>
        <ErrorMessage message={createError} className="mb-3" />
        <form onSubmit={handleCreate} className="flex gap-2">
          <input
            value={newName}
            onChange={e => setNewName(e.target.value)}
            className="input-field"
            placeholder="Название категории"
            required
          />
          <button type="submit" disabled={creating} className="btn-primary whitespace-nowrap">
            {creating ? '...' : 'Добавить'}
          </button>
        </form>
      </div>

      <ErrorMessage message={error} className="mb-4" />

      {loading ? <Loader className="py-12" /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-800 text-slate-400 uppercase text-xs">
              <tr>
                <th className="px-5 py-3 text-left">ID</th>
                <th className="px-5 py-3 text-left">Название</th>
                <th className="px-5 py-3 text-left">Создано</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {categories.map(c => (
                <tr key={c.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-5 py-3 text-slate-500">#{c.id}</td>
                  <td className="px-5 py-3 font-medium text-slate-100">{c.name}</td>
                  <td className="px-5 py-3 text-slate-500">
                    {new Date(c.created_at).toLocaleDateString('ru-KZ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {categories.length === 0 && (
            <p className="text-center text-slate-500 py-8">Категорий пока нет</p>
          )}
        </div>
      )}
    </div>
  )
}
