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
      .catch(() => setError('Failed to load categories'))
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
      setCreateError(e.response?.data?.error || 'Failed to create category')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Categories</h1>

      <div className="card p-5 mb-6 max-w-md">
        <h2 className="font-semibold text-gray-700 mb-3">Add New Category</h2>
        <ErrorMessage message={createError} className="mb-3" />
        <form onSubmit={handleCreate} className="flex gap-2">
          <input
            value={newName}
            onChange={e => setNewName(e.target.value)}
            className="input-field"
            placeholder="Category name"
            required
          />
          <button type="submit" disabled={creating} className="btn-primary whitespace-nowrap">
            {creating ? '...' : 'Add'}
          </button>
        </form>
      </div>

      <ErrorMessage message={error} className="mb-4" />

      {loading ? <Loader className="py-12" /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                <th className="px-5 py-3 text-left">ID</th>
                <th className="px-5 py-3 text-left">Name</th>
                <th className="px-5 py-3 text-left">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 text-gray-500">#{c.id}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">{c.name}</td>
                  <td className="px-5 py-3 text-gray-500">
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {categories.length === 0 && (
            <p className="text-center text-gray-500 py-8">No categories yet</p>
          )}
        </div>
      )}
    </div>
  )
}
