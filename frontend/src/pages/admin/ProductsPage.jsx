import { useEffect, useState } from 'react'
import { productsAPI, categoriesAPI } from '../../services/api'
import Loader from '../../components/Loader'
import ErrorMessage from '../../components/ErrorMessage'

const emptyForm = { name: '', description: '', price: '', image_url: '', stock: '', category_id: '' }

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([productsAPI.list({ limit: 100 }), categoriesAPI.getAll()])
      .then(([pRes, cRes]) => {
        setProducts(pRes.data.data?.products || [])
        setCategories(cRes.data.data || [])
      })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setFormError(null)
    setShowForm(true)
  }

  const openEdit = (p) => {
    setEditing(p)
    setForm({
      name: p.name, description: p.description, price: String(p.price),
      image_url: p.image_url, stock: String(p.stock), category_id: String(p.category_id),
    })
    setFormError(null)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    try {
      await productsAPI.remove(id)
      load()
    } catch {
      setError('Failed to delete product')
    }
  }

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    const payload = {
      name: form.name, description: form.description,
      price: parseFloat(form.price), image_url: form.image_url,
      stock: parseInt(form.stock), category_id: parseInt(form.category_id),
    }
    try {
      if (editing) await productsAPI.update(editing.id, payload)
      else await productsAPI.create(payload)
      setShowForm(false)
      load()
    } catch (e) {
      setFormError(e.response?.data?.error || 'Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <button onClick={openCreate} className="btn-primary">+ Add Product</button>
      </div>

      <ErrorMessage message={error} className="mb-4" />

      {showForm && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">{editing ? 'Edit Product' : 'New Product'}</h2>
          <ErrorMessage message={formError} className="mb-4" />
          <form onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4">
            {[
              { label: 'Name', key: 'name', type: 'text' },
              { label: 'Price ($)', key: 'price', type: 'number' },
              { label: 'Stock', key: 'stock', type: 'number' },
              { label: 'Image URL', key: 'image_url', type: 'url' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input
                  type={type}
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="input-field"
                  step={key === 'price' ? '0.01' : undefined}
                  min={key === 'price' || key === 'stock' ? '0' : undefined}
                  required={key !== 'image_url'}
                />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={form.category_id}
                onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                className="input-field"
                required
              >
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="input-field"
                rows={3}
              />
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <Loader className="py-12" /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Product</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Price</th>
                  <th className="px-4 py-3 text-left">Stock</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.image_url && (
                          <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                        )}
                        <div>
                          <p className="font-medium text-gray-900">{p.name}</p>
                          <p className="text-xs text-gray-400 truncate max-w-xs">{p.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.category?.name || '—'}</td>
                    <td className="px-4 py-3 font-semibold">${p.price.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${p.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(p)} className="text-blue-600 hover:underline text-xs">Edit</button>
                        <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && <p className="text-center text-gray-500 py-8">No products yet</p>}
          </div>
        </div>
      )}
    </div>
  )
}
