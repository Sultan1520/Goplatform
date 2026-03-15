import { useState, useEffect, useCallback } from 'react'
import { cartAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'

export function useCart() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchCart = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const res = await cartAPI.get()
      setItems(res.data.data || [])
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load cart')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => { fetchCart() }, [fetchCart])

  const addItem = async (productId, quantity = 1) => {
    await cartAPI.add({ product_id: productId, quantity })
    await fetchCart()
  }

  const updateItem = async (id, quantity) => {
    await cartAPI.update(id, { quantity })
    await fetchCart()
  }

  const removeItem = async (id) => {
    await cartAPI.remove(id)
    await fetchCart()
  }

  const total = items.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0)
  const count = items.reduce((sum, item) => sum + item.quantity, 0)

  return { items, loading, error, addItem, updateItem, removeItem, total, count, refetch: fetchCart }
}
