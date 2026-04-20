import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Store } from 'lucide-react'

export default function GrocerCart() {
  const { cart, updateQuantity, removeItem, getCartByFarmer } = useCart()
  const farmerGroups = getCartByFarmer()

  if (cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8 border border-gray-100">
          <ShoppingBag className="w-10 h-10 text-gray-300" />
        </div>
        <h1 className="text-4xl font-display font-bold text-gray-900 mb-4 tracking-tight">Your cart is empty</h1>
        <p className="text-gray-500 mb-10 text-lg max-w-sm mx-auto">Looks like you haven't added any fresh produce to your order yet.</p>
        <Link to="/grocer/browse" className="btn-primary inline-flex items-center text-lg px-10 py-4 shadow-xl shadow-primary-600/20">
          Browse Marketplace
          <ArrowRight className="ml-2 w-5 h-5" />
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-4xl font-display font-bold text-gray-900 tracking-tight mb-2">Shopping Cart</h1>
      <p className="text-gray-500 mb-10 font-medium">You have {cart.item_count} items from {farmerGroups.length} different farms.</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          {farmerGroups.map((group) => (
            <div key={group.farmerId} className="card shadow-lg shadow-gray-200/50 overflow-visible">
              {/* Farm Group Header */}
              <div className="p-6 border-b bg-gray-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center mr-3">
                    <Store className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-display font-bold text-gray-900">{group.farmerName}</h2>
                    <Link to={`/grocer/farm/${group.farmerId}`} className="text-xs text-primary-600 font-bold hover:underline">View Store</Link>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Store Subtotal</p>
                  <p className="text-xl font-display font-bold text-gray-900">${group.subtotal.toFixed(2)}</p>
                </div>
              </div>

              {/* Items List */}
              <div className="divide-y">
                {group.items.map((item) => (
                  <div key={item.id} className="p-6 flex flex-col sm:flex-row gap-6">
                    <div className="w-24 h-24 bg-gray-50 rounded-2xl overflow-hidden flex-shrink-0 border border-gray-100">
                      {item.product.image_url ? (
                        <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl opacity-30">🥬</div>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h3 className="font-display font-bold text-gray-900 text-lg leading-tight">{item.product.name}</h3>
                          <p className="text-sm font-bold text-primary-600 uppercase tracking-wider mt-1">{item.product.category}</p>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          title="Remove item"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex justify-between items-end mt-4">
                        <div className="flex items-center bg-gray-100 rounded-xl p-1 border border-gray-200">
                          <button
                            onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            className="p-2 text-gray-500 hover:text-primary-600 hover:bg-white rounded-lg transition-all active:scale-90"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-bold text-gray-900">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-2 text-gray-500 hover:text-primary-600 hover:bg-white rounded-lg transition-all active:scale-90"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-400 font-medium">${item.product.price_per_unit.toFixed(2)} / {item.product.unit}</p>
                          <p className="text-lg font-bold text-gray-900">${(item.quantity * item.product.price_per_unit).toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Farmer Group Footer / Checkout */}
              <div className="p-6 bg-gray-50/50 border-t flex justify-end">
                <Link
                  to={`/grocer/checkout/${group.farmerId}`}
                  className="btn-primary shadow-lg shadow-primary-600/10 flex items-center font-bold px-8"
                >
                  Checkout from this Farm
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Total Summary Sticky */}
        <div className="space-y-6">
          <div className="sticky top-24 card p-8 shadow-xl shadow-primary-900/5 overflow-visible">
            <h2 className="text-xl font-display font-bold text-gray-900 mb-6">Cart Summary</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-gray-500">
                <span className="font-medium">Total Items</span>
                <span className="font-bold text-gray-900">{cart.item_count}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span className="font-medium">Farms Involved</span>
                <span className="font-bold text-gray-900">{farmerGroups.length}</span>
              </div>
              <div className="pt-4 border-t border-dashed">
                <div className="flex justify-between text-lg">
                  <span className="font-bold text-gray-900">Cart Total</span>
                  <span className="font-display font-bold text-primary-700 text-2xl">${cart.subtotal.toFixed(2)}</span>
                </div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1 text-right">Excluding fees & tax</p>
              </div>
            </div>

            <div className="p-4 bg-primary-50 rounded-2xl border border-primary-100 flex items-start gap-3 mb-8">
              <ShoppingBag className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-primary-800 leading-relaxed font-medium">
                Orders are processed per farm to ensure separate delivery and fulfillment tracking.
              </p>
            </div>

            <Link to="/grocer/browse" className="btn-secondary w-full py-4 font-bold flex justify-center items-center">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
