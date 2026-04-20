import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../api/client'
import ProductCard from '../../components/ProductCard'
import toast from 'react-hot-toast'
import { ArrowLeft, Heart, MapPin, Phone, Info, Star, ShieldCheck, Mail } from 'lucide-react'

export default function GrocerFarmDetail() {
  const { id } = useParams()
  const [farmer, setFarmer] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    loadFarm()
  }, [id])

  const loadFarm = async () => {
    try {
      const [farmerData, productsData, favorites] = await Promise.all([
        api.getFarmer(id),
        api.listProducts({ farmer_id: id }),
        api.getFavorites(),
      ])
      setFarmer(farmerData)
      setProducts(productsData)
      setIsFavorite(favorites.some(f => f.farmer_id === parseInt(id)))
    } catch (error) {
      toast.error('Failed to load farm details')
    } finally {
      setLoading(false)
    }
  }

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await api.removeFavorite(id)
        setIsFavorite(false)
        toast.success('Removed from favorites')
      } else {
        await api.addFavorite(parseInt(id))
        setIsFavorite(true)
        toast.success('Added to favorites!')
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!farmer) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-display font-bold mb-4">Farm not found</h1>
        <Link to="/grocer/browse" className="btn-primary inline-flex items-center">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Browse
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back Link */}
      <Link to="/grocer/browse" className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-primary-600 mb-8 group transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Marketplace
      </Link>

      {/* Farm Profile Header */}
      <div className="card mb-12 overflow-visible relative">
        {/* Banner Area */}
        <div className="h-48 bg-gradient-to-r from-primary-600 to-primary-800 rounded-t-xl"></div>
        
        <div className="px-8 pb-8">
          <div className="flex flex-col md:flex-row gap-8 -mt-16">
            {/* Farm Avatar */}
            <div className="relative w-40 h-40 flex-shrink-0">
              <div className="w-full h-full bg-white rounded-3xl shadow-xl p-2 border border-white">
                <div className="w-full h-full bg-gray-100 rounded-2xl flex items-center justify-center overflow-hidden">
                  {farmer.image_url ? (
                    <img
                      src={farmer.image_url}
                      alt={farmer.business_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl">🌾</span>
                  )}
                </div>
              </div>
              <button
                onClick={toggleFavorite}
                className={`absolute -bottom-2 -right-2 p-3 rounded-2xl shadow-xl border-4 border-white transition-all transform hover:scale-110 active:scale-95 ${
                  isFavorite ? 'bg-red-500 text-white' : 'bg-white text-gray-300 hover:text-gray-400'
                }`}
              >
                <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Farm Info */}
            <div className="flex-1 pt-4 md:pt-20">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-4xl font-display font-bold text-gray-900 tracking-tight">{farmer.business_name}</h1>
                    <div className="bg-primary-50 text-primary-700 p-1 rounded-full" title="Verified Farmer">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-y-2 gap-x-6 mt-2 text-gray-500 font-medium">
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1.5 text-primary-500" />
                      {farmer.city}, {farmer.state}
                    </div>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 mr-1.5 text-amber-500 fill-amber-500" />
                      4.9 (124 reviews)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-10">
            <div className="lg:col-span-2">
               <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">About the Farm</h3>
               <p className="text-lg text-gray-600 leading-relaxed">
                 {farmer.description || 'Welcome to our farm store! We are dedicated to providing the highest quality local produce using sustainable farming practices. Our mission is to strengthen the local food system by connecting directly with restaurants and grocers like you.'}
               </p>
            </div>
            
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 flex flex-col gap-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Farm Contact</h3>
              <div className="flex items-center text-sm font-medium text-gray-700">
                <div className="w-8 h-8 rounded-lg bg-white shadow-sm border border-gray-100 flex items-center justify-center mr-3">
                  <Phone className="w-4 h-4 text-primary-600" />
                </div>
                {farmer.phone || '(555) 012-3456'}
              </div>
              <div className="flex items-center text-sm font-medium text-gray-700">
                <div className="w-8 h-8 rounded-lg bg-white shadow-sm border border-gray-100 flex items-center justify-center mr-3">
                  <Mail className="w-4 h-4 text-primary-600" />
                </div>
                {farmer.email}
              </div>
              <div className="flex items-center text-sm font-medium text-gray-700">
                <div className="w-8 h-8 rounded-lg bg-white shadow-sm border border-gray-100 flex items-center justify-center mr-3">
                  <Info className="w-4 h-4 text-primary-600" />
                </div>
                Response time: &lt; 2 hours
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Farm's Products */}
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Farm Catalog</h2>
        <div className="text-sm text-gray-500 font-medium">Showing {products.length} products</div>
      </div>
      
      {products.length === 0 ? (
        <div className="card p-20 text-center bg-gray-50/50">
          <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mx-auto mb-6 border border-gray-100">
            <span className="text-4xl text-gray-200">🥬</span>
          </div>
          <h3 className="text-xl font-display font-bold text-gray-900 mb-2">No products listed</h3>
          <p className="text-gray-500 max-w-sm mx-auto">This farm hasn't added any products to their public catalog yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} showFarmer={false} />
          ))}
        </div>
      )}
    </div>
  )
}
