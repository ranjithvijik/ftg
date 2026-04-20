import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { LogOut, ShoppingCart, User, Menu, X } from 'lucide-react'
import { useState } from 'react'

export default function Navbar() {
  const { user, isAuthenticated, isFarmer, isGrocer, logout } = useAuth()
  const { cart } = useCart()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">🌾</span>
              <span className="font-display font-bold text-xl tracking-tight text-primary-900">
                Farm to Grocer
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                </Link>
              </>
            ) : (
              <>
                {isFarmer && (
                  <>
                    <Link to="/farmer/dashboard" className="text-gray-600 hover:text-primary-600 font-medium">Dashboard</Link>
                    <Link to="/farmer/products" className="text-gray-600 hover:text-primary-600 font-medium">Products</Link>
                    <Link to="/farmer/orders" className="text-gray-600 hover:text-primary-600 font-medium">Orders</Link>
                  </>
                )}
                {isGrocer && (
                  <>
                    <Link to="/grocer/browse" className="text-gray-600 hover:text-primary-600 font-medium">Browse</Link>
                    <Link to="/grocer/orders" className="text-gray-600 hover:text-primary-600 font-medium">My Orders</Link>
                    <Link to="/grocer/cart" className="relative text-gray-600 hover:text-primary-600">
                      <ShoppingCart className="w-6 h-6" />
                      {cart.item_count > 0 && (
                        <span className="absolute -top-2 -right-2 bg-accent-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-white">
                          {cart.item_count}
                        </span>
                      )}
                    </Link>
                  </>
                )}
                <div className="h-6 w-px bg-gray-200"></div>
                <div className="flex items-center space-x-4">
                  <div className="text-right hidden lg:block">
                    <p className="text-sm font-semibold text-gray-900">{user.business_name}</p>
                    <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                  </div>
                  <button
                    onClick={logout}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-600 p-2"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden border-t bg-white px-4 py-4 space-y-2">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="block px-4 py-2 text-gray-600">Sign In</Link>
              <Link to="/register" className="block px-4 py-2 btn-primary text-center">Get Started</Link>
            </>
          ) : (
            <>
              {isFarmer && (
                <>
                  <Link to="/farmer/dashboard" className="block px-4 py-2 text-gray-600">Dashboard</Link>
                  <Link to="/farmer/products" className="block px-4 py-2 text-gray-600">Products</Link>
                  <Link to="/farmer/orders" className="block px-4 py-2 text-gray-600">Orders</Link>
                </>
              )}
              {isGrocer && (
                <>
                  <Link to="/grocer/browse" className="block px-4 py-2 text-gray-600">Browse</Link>
                  <Link to="/grocer/orders" className="block px-4 py-2 text-gray-600">My Orders</Link>
                  <Link to="/grocer/cart" className="block px-4 py-2 text-gray-600">Cart ({cart.item_count})</Link>
                </>
              )}
              <div className="pt-4 border-t mt-4 flex items-center justify-between px-4">
                <div>
                  <p className="font-semibold text-gray-900">{user.business_name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                </div>
                <button onClick={logout} className="text-red-500 flex items-center space-x-2">
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
