import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { productsAPI, categoriesAPI } from '../services/api'
import ProductCard from '../components/ProductCard'
import CategoryFilter from '../components/CategoryFilter'
import SearchBar from '../components/SearchBar'
import Pagination from '../components/Pagination'
import Loader from '../components/Loader'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [meta, setMeta] = useState({ total: 0, page: 1, total_pages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const search   = searchParams.get('search') || ''
  const category = searchParams.get('category') ? Number(searchParams.get('category')) : null
  const page     = Number(searchParams.get('page') || 1)

  useEffect(() => {
    categoriesAPI.getAll().then(res => setCategories(res.data.data || []))
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    const params = { page, limit: 12 }
    if (search)   params.search   = search
    if (category) params.category = category

    productsAPI.list(params)
      .then(res => {
        const d = res.data.data
        setProducts(d.products || [])
        setMeta({ total: d.total, page: d.page, total_pages: d.total_pages })
      })
      .catch(() => setError('Failed to load products'))
      .finally(() => setLoading(false))
  }, [search, category, page])

  const setParam = (key, value) => {
    const p = Object.fromEntries(searchParams)
    if (value) p[key] = value; else delete p[key]
    p.page = '1'
    setSearchParams(p)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchBar value={search} onChange={v => setParam('search', v)} />
        </div>
      </div>

      <CategoryFilter
        categories={categories}
        selectedId={category}
        onChange={v => setParam('category', v)}
      />

      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{meta.total} product{meta.total !== 1 ? 's' : ''} found</span>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Loader className="py-16" />
      ) : products.length === 0 ? (
        <EmptyState icon="🔍" title="No products found" description="Try a different search or category" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
          <Pagination
            page={meta.page}
            totalPages={meta.total_pages}
            onChange={p => setParam('page', p)}
          />
        </>
      )}
    </div>
  )
}
