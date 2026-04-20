import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client'
import toast from 'react-hot-toast'
import { Plus, Search, Edit2, Trash2, Filter, Package, AlertCircle, ChevronUp, ChevronDown } from 'lucide-react'

export default function FarmerProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const data = await api.getMyProducts()
      setProducts(data)
    } catch (error) {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    
    try {
      await api.deleteProduct(id)
      toast.success('Product removed')
      loadProducts()
    } catch (error) {
      toast.error(error.message)
    }
  }

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 tracking-tight">Product Catalog</h1>
          <p className="text-gray-500 mt-1">Manage your offerings and track inventory levels.</p>
        </div>
        <Link to="/farmer/products/new" className="btn-primary flex items-center shadow-lg shadow-primary-600/20">
          <Plus className="w-5 h-5 mr-2" />
          Add New Product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="card p-20 text-center bg-gray-50/50">
          <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mx-auto mb-6 border border-gray-100">
            <Package className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">No products yet</h2>
          <p className="text-gray-500 max-w-sm mx-auto mb-8">
            Your catalog is empty. Start by adding your first product to begin selling to local grocers.
          </p>
          <Link to="/farmer/products/new" className="btn-primary inline-flex items-center">
            <Plus className="w-5 h-5 mr-2" />
            Add Your First Product
          </Link>
        </div>
      ) : (
        <>
          {/* Filters Bar */}
          <div className="mb-8 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by product name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-11 py-3 bg-white shadow-sm border-gray-200"
              />
            </div>
            <button className="btn bg-white border border-gray-200 text-gray-600 flex items-center hover:bg-gray-50">
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <div key={product.id} className="card group hover:shadow-xl transition-all duration-300 flex flex-col">
                <div className="aspect-[16/10] bg-gray-100 relative overflow-hidden">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl opacity-40">
                      📦
                    </div>
                  )}
                  
                  <div className="absolute top-3 right-3 flex gap-2">
                    {product.is_organic && (
                      <span className="bg-emerald-500 text-white text-[10px] font-bold uppercase px-2 py-1 rounded shadow-sm">
                        Organic
                      </span>
                    )}
                    {!product.is_active && (
                      <span className="bg-gray-900/80 text-white text-[10px] font-bold uppercase px-2 py-1 rounded backdrop-blur-sm">
                        Inactive
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-display font-bold text-lg text-gray-900 line-clamp-1">{product.name}</h3>
                  </div>
                  <p className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-4">{product.category}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6 mt-auto">
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Price</p>
                      <p className="text-lg font-bold text-gray-900">${product.price_per_unit.toFixed(2)}<span className="text-xs font-normal text-gray-500">/{product.unit}</span></p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl relative overflow-hidden">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Stock</p>
                      <div className="flex items-center">
                        <p className={`text-lg font-bold ${product.quantity_available < 10 ? 'text-red-500' : 'text-gray-900'}`}>
                          {product.quantity_available}
                        </p>
                        <span className="text-xs font-normal text-gray-500 ml-1">{product.unit}s</span>
                      </div>
                      {product.quantity_available < 10 && (
                        <AlertCircle className="absolute -bottom-1 -right-1 w-6 h-6 text-red-500/10" />
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      to={`/farmer/products/${product.id}/edit`}
                      className="flex-1 btn bg-gray-100 text-gray-700 hover:bg-gray-200 flex items-center justify-center text-sm font-bold"
                    >
                      <Edit2 className="w-4 h-4 mr-2" />
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="p-2.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition-colors"
                      title="Delete Product"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
