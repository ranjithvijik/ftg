import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client'
import ProductCard from '../../components/ProductCard'
import { Search, MapPin, Filter, X, ChevronRight, Star } from 'lucide-react'

export default function GrocerBrowse() {
  const [products, setProducts] = useState([])
  const [farmers, setFarmers] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('products') // 'products' or 'farms'
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    is_organic: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (!loading && view === 'products') {
      loadProducts()
    }
  }, [filters, view])

  const loadData = async () => {
    try {
      const [productsData, farmersData, categoriesData] = await Promise.all([
        api.listProducts(),
        api.listFarmers(),
        api.getCategories(),
      ])
      setProducts(productsData)
      setFarmers(farmersData)
      setCategories(categoriesData)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadProducts = async () => {
    try {
      const params = {}
      if (filters.search) params.search = filters.search
      if (filters.category) params.category = filters.category
      if (filters.is_organic) params.is_organic = filters.is_organic === 'true'
      
      const data = await api.listProducts(params)
      setProducts(data)
    } catch (error) {
      console.error('Failed to load products:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-gray-900 tracking-tight">Marketplace</h1>
        <p className="text-gray-500 mt-2 text-lg">Fresh produce directly from local farms to your business.</p>
      </div>

      {/* Navigation and Filters */}
      <div className="flex flex-col md:flex-row gap-6 mb-10 items-stretch md:items-center">
        {/* View Toggle */}
        <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-gray-100 self-start">
          <button
            onClick={() => setView('products')}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
              view === 'products'
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Products
          </button>
          <button
            onClick={() => setView('farms')}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
              view === 'farms'
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Farms
          </button>
        </div>

        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder={view === 'products' ? "Search for fresh produce..." : "Search for local farms..."}
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="input pl-12 py-3.5 bg-white shadow-sm border-gray-100"
          />
        </div>
      </div>

      {view === 'products' ? (
        <>
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className="w-full lg:w-64 space-y-8 flex-shrink-0">
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Categories</h3>
                <div className="space-y-1">
                  <button
                    onClick={() => setFilters({ ...filters, category: '' })}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filters.category === '' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setFilters({ ...filters, category: cat })}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        filters.category === cat ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Certifications</h3>
                <label className="flex items-center group cursor-pointer">
                  <div className={`w-5 h-5 rounded border-2 mr-3 flex items-center justify-center transition-colors ${filters.is_organic === 'true' ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-gray-200 group-hover:border-primary-400'}`}>
                    {filters.is_organic === 'true' && <svg className="w-3 h-3 text-white fill-current" viewBox="0 0 20 20"><path d="M0 11l2-2 5 5L18 3l2 2L7 18z"/></svg>}
                  </div>
                  <input
                    type="checkbox"
                    className="hidden"
                    checked={filters.is_organic === 'true'}
                    onChange={(e) => setFilters({ ...filters, is_organic: e.target.checked ? 'true' : '' })}
                  />
                  <span className="text-sm font-medium text-gray-700">Organic Only</span>
                </label>
              </div>

              {(filters.search || filters.category || filters.is_organic) && (
                <button
                  onClick={() => setFilters({ search: '', category: '', is_organic: '' })}
                  className="text-xs font-bold text-red-500 flex items-center hover:text-red-600"
                >
                  <X className="w-3 h-3 mr-1" />
                  Clear All Filters
                </button>
              )}
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              {products.length === 0 ? (
                <div className="card p-20 text-center bg-gray-50/50">
                  <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mx-auto mb-6 border border-gray-100">
                    <Search className="w-10 h-10 text-gray-200" />
                  </div>
                  <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">No matching products</h2>
                  <p className="text-gray-500 max-w-sm mx-auto">Try adjusting your filters or search terms to find what you're looking for.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        /* Farms Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {farmers.map((farmer) => (
            <Link
              key={farmer.id}
              to={`/grocer/farm/${farmer.id}`}
              className="card group hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="aspect-[2/1] bg-gray-100 relative overflow-hidden">
                {farmer.image_url ? (
                  <img
                    src={farmer.image_url}
                    alt={farmer.business_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl opacity-30">
                    🌾
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                   <div className="flex items-center text-white/90 text-xs font-bold tracking-wider uppercase mb-1">
                     <MapPin className="w-3 h-3 mr-1 text-primary-400" />
                     {farmer.city}, {farmer.state}
                   </div>
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-display font-bold text-xl text-gray-900">{farmer.business_name}</h3>
                  <div className="flex items-center bg-gray-50 px-2 py-1 rounded text-xs font-bold text-gray-500">
                    <Star className="w-3 h-3 mr-1 text-amber-500 fill-amber-500" />
                    4.9
                  </div>
                </div>
                <p className="text-gray-600 text-sm mb-6 line-clamp-2 leading-relaxed">
                  {farmer.description || 'Dedicated to providing fresh, sustainable produce for our local community.'}
                </p>
                <div className="flex items-center text-primary-600 text-sm font-bold group-hover:translate-x-2 transition-transform">
                  View Farm Store
                  <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
