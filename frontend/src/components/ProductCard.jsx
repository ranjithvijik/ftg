import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { Plus, ShoppingCart, Info } from 'lucide-react'

export default function ProductCard({ product, showFarmer = true }) {
  const { addItem } = useCart()
  const { isGrocer } = useAuth()

  return (
    <div className="card group hover:shadow-lg transition-all duration-300">
      {/* Image Container */}
      <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">
            {product.category === 'Vegetables' ? '🥬' : 
             product.category === 'Fruits' ? '🍎' : 
             product.category === 'Dairy' ? '🥛' : 
             product.category === 'Meat' ? '🥩' : '📦'}
          </div>
        )}
        
        {/* Organic Badge */}
        {product.is_organic && (
          <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold uppercase py-1 px-2 rounded-md shadow-sm">
            Organic
          </div>
        )}

        {/* Quick Add Button (Grocer only) */}
        {isGrocer && product.quantity_available > 0 && (
          <button
            onClick={() => addItem(product.id, 1)}
            className="absolute bottom-2 right-2 bg-white text-primary-600 p-2 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:bg-primary-600 hover:text-white"
            title="Add 1 to cart"
          >
            <Plus className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors truncate">
            {product.name}
          </h3>
        </div>

        {showFarmer && product.farmer && (
          <Link 
            to={`/grocer/farm/${product.farmer_id}`} 
            className="text-xs text-gray-500 hover:text-primary-500 flex items-center mb-2"
          >
            <span className="mr-1">👨‍🌾</span> {product.farmer.business_name}
          </Link>
        )}

        <p className="text-gray-500 text-xs line-clamp-2 mb-3 min-h-[2rem]">
          {product.description || 'Fresh local produce.'}
        </p>

        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-lg font-bold text-gray-900">${product.price_per_unit.toFixed(2)}</span>
            <span className="text-gray-500 text-xs"> / {product.unit}</span>
          </div>
          <div className="text-right">
            <p className={`text-[10px] font-medium ${
              product.quantity_available < 10 ? 'text-red-500' : 'text-gray-400'
            }`}>
              {product.quantity_available} {product.unit} left
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
