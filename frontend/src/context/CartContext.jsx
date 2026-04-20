import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/client'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const CartContext = createContext()

export function CartProvider({ children }) {
  const { isAuthenticated, isGrocer } = useAuth()
  const [cart, setCart] = useState({ items: [], subtotal: 0, item_count: 0 })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated && isGrocer) {
      loadCart()
    } else {
      setCart({ items: [], subtotal: 0, item_count: 0 })
    }
  }, [isAuthenticated, isGrocer])

  const loadCart = async () => {
    setLoading(true)
    try {
      const data = await api.getCart()
      setCart(data)
    } catch (error) {
      console.error('Failed to load cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const addItem = async (productId, quantity = 1) => {
    try {
      await api.addToCart({ product_id: productId, quantity })
      toast.success('Added to cart')
      await loadCart()
    } catch (error) {
      toast.error(error.message)
    }
  }

  const updateQuantity = async (itemId, quantity) => {
    try {
      await api.updateCartItem(itemId, { quantity })
      await loadCart()
    } catch (error) {
      toast.error(error.message)
    }
  }

  const removeItem = async (itemId) => {
    try {
      await api.removeFromCart(itemId)
      toast.success('Removed from cart')
      await loadCart()
    } catch (error) {
      toast.error(error.message)
    }
  }

  const clearCart = async () => {
    try {
      await api.clearCart()
      await loadCart()
    } catch (error) {
      console.error('Failed to clear cart:', error)
    }
  }

  // Group cart items by farmer for checkout
  const getCartByFarmer = () => {
    const groups = {}
    cart.items.forEach((item) => {
      const farmerId = item.product.farmer_id
      const farmerName = item.product.farmer.business_name
      
      if (!groups[farmerId]) {
        groups[farmerId] = {
          farmerId,
          farmerName,
          items: [],
          subtotal: 0,
        }
      }
      
      groups[farmerId].items.push(item)
      groups[farmerId].subtotal += item.quantity * item.product.price_per_unit
    })
    
    return Object.values(groups)
  }

  const value = {
    cart,
    loading,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    loadCart,
    getCartByFarmer,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
