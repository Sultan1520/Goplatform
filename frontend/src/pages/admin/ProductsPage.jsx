import { useEffect, useState } from 'react'
import { productsAPI, categoriesAPI } from '../../services/api'
import Loader from '../../components/Loader'
import ErrorMessage from '../../components/ErrorMessage'
import { formatPrice } from '../../utils/format'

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
      .catch(() => setError('Не удалось загрузить данные'))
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
    if (!confirm('Удалить этот товар?')) return
    try {
      await productsAPI.remove(id)
      load()
    } catch {
      setError('Не удалось удалить товар')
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
      setFormError(e.response?.data?.error || 'Не удалось сохранить товар')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-100">Товары</h1>
        <button onClick={openCreate} className="btn-primary">+ Добавить товар</button>
      </div>

      <ErrorMessage message={error} className="mb-4" />

      {showForm && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold text-slate-100 mb-4">{editing ? 'Редактировать товар' : 'Новый товар'}</h2>
          <ErrorMessage message={formError} className="mb-4" />
          <form onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4">
            {[
              { label: 'Название', key: 'name', type: 'text' },
              { label: 'Цена (тг)', key: 'price', type: 'number' },
              { label: 'Остаток', key: 'stock', type: 'number' },
              { label: 'URL изображения', key: 'image_url', type: 'url' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
                <input
                  type={type}
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="input-field"
                  step={key === 'price' ? '1' : undefined}
                  min={key === 'price' || key === 'stock' ? '0' : undefined}
                  required={key !== 'image_url'}
                />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Категория</label>
              <select
                value={form.category_id}
                onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                className="input-field"
                required
              >
                <option value="">Выберите категорию</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-400 mb-1">Описание</label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="input-field"
                rows={3}
              />
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Сохраняем...' : 'Сохранить'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Отмена</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <Loader className="py-12" /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-800 text-slate-400 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Товар</th>
                  <th className="px-4 py-3 text-left">Категория</th>
                  <th className="px-4 py-3 text-left">Цена</th>
                  <th className="px-4 py-3 text-left">Остаток</th>
                  <th className="px-4 py-3 text-left">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.image_url && (
                          <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-slate-800" />
                        )}
                        <div>
                          <p className="font-medium text-slate-100">{p.name}</p>
                          <p className="text-xs text-slate-500 truncate max-w-xs">{p.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{p.category?.name || '—'}</td>
                    <td className="px-4 py-3 font-semibold text-violet-400">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${p.stock > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(p)} className="text-violet-400 hover:text-violet-300 text-xs transition-colors">Изменить</button>
                        <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:text-red-300 text-xs transition-colors">Удалить</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && <p className="text-center text-slate-500 py-8">Товаров пока нет</p>}
          </div>
        </div>
      )}
    </div>
  )
}
