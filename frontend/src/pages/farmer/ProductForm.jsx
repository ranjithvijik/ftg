import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '../../api/client'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, ShoppingBag, Tag, Layers, DollarSign, Box, Image as ImageIcon, CheckCircle, XCircle } from 'lucide-react'

const CATEGORIES = [
  'Vegetables', 'Fruits', 'Dairy', 'Eggs', 'Meat', 
  'Poultry', 'Grains', 'Herbs', 'Honey', 'Other',
]

const UNITS = ['lb', 'kg', 'oz', 'bunch', 'each', 'dozen', 'pint', 'quart', 'gallon']

export default function FarmerProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Vegetables',
    unit: 'lb',
    price_per_unit: '',
    quantity_available: '',
    min_order_quantity: 1,
    is_organic: false,
    image_url: '',
  })
  const [loading, setLoading] = useState(false)
  const [loadingProduct, setLoadingProduct] = useState(isEdit)

  useEffect(() => {
    if (isEdit) {
      loadProduct()
    }
  }, [id])

  const loadProduct = async () => {
    try {
      const product = await api.getProduct(id)
      setFormData({
        name: product.name,
        description: product.description || '',
        category: product.category,
        unit: product.unit,
        price_per_unit: product.price_per_unit,
        quantity_available: product.quantity_available,
        min_order_quantity: product.min_order_quantity,
        is_organic: product.is_organic,
        image_url: product.image_url || '',
      })
    } catch (error) {
      toast.error('Failed to load product')
      navigate('/farmer/products')
    } finally {
      setLoadingProduct(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const data = {
        ...formData,
        price_per_unit: parseFloat(formData.price_per_unit),
        quantity_available: parseInt(formData.quantity_available),
        min_order_quantity: parseInt(formData.min_order_quantity),
      }

      if (isEdit) {
        await api.updateProduct(id, data)
        toast.success('Product updated successfully!')
      } else {
        await api.createProduct(data)
        toast.success('Product added to catalog!')
      }
      navigate('/farmer/products')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  if (loadingProduct) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/farmer/products" className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-primary-600 mb-8 group transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Products
      </Link>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-10">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 tracking-tight">
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-gray-500 mt-1">Provide details about your produce for grocers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Form Container */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="card p-8 shadow-xl shadow-gray-200/50 space-y-8">
            <section className="space-y-6">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest border-b pb-2">Basic Information</h3>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <ShoppingBag className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="input pl-11 py-3"
                    placeholder="e.g., Organic Honeycrisp Apples"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="input py-3 min-h-[120px]"
                  placeholder="Tell grocers about your product, cultivar, harvest date, etc..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Tag className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="input pl-11 py-3 appearance-none bg-white"
                      required
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                    Selling Unit <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Layers className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      name="unit"
                      value={formData.unit}
                      onChange={handleChange}
                      className="input pl-11 py-3 appearance-none bg-white"
                      required
                    >
                      {UNITS.map((unit) => (
                        <option key={unit} value={unit}>{unit}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-6">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest border-b pb-2">Pricing & Inventory</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                    Price per {formData.unit} ($) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <DollarSign className="h-5 w-5 text-emerald-500" />
                    </div>
                    <input
                      type="number"
                      name="price_per_unit"
                      value={formData.price_per_unit}
                      onChange={handleChange}
                      className="input pl-11 py-3"
                      min="0.01"
                      step="0.01"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                    Total Quantity <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Box className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      name="quantity_available"
                      value={formData.quantity_available}
                      onChange={handleChange}
                      className="input pl-11 py-3"
                      min="0"
                      placeholder="0"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                  Minimum Order Quantity
                </label>
                <input
                  type="number"
                  name="min_order_quantity"
                  value={formData.min_order_quantity}
                  onChange={handleChange}
                  className="input py-3"
                  min="1"
                />
                <p className="text-[10px] text-gray-400 mt-1.5 ml-1">Smallest amount a grocer must buy in single order.</p>
              </div>
            </section>

            <section className="space-y-6">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest border-b pb-2">Visuals & Meta</h3>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                  Product Image URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <ImageIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="url"
                    name="image_url"
                    value={formData.image_url}
                    onChange={handleChange}
                    className="input pl-11 py-3"
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>
              </div>

              <div className="flex items-center p-4 bg-emerald-50 rounded-2xl border border-emerald-100 group cursor-pointer" onClick={() => setFormData({...formData, is_organic: !formData.is_organic})}>
                <div className={`w-6 h-6 rounded-md border-2 mr-3 flex items-center justify-center transition-colors ${formData.is_organic ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-emerald-200'}`}>
                  {formData.is_organic && <CheckCircle className="w-4 h-4 text-white" />}
                </div>
                <div className="flex-1">
                  <span className="block text-sm font-bold text-emerald-900">Certified Organic Produce</span>
                  <span className="block text-[10px] text-emerald-600">Checking this will add an organic badge to your product listing.</span>
                </div>
                <input
                  type="checkbox"
                  name="is_organic"
                  checked={formData.is_organic}
                  onChange={handleChange}
                  className="hidden"
                />
              </div>
            </section>

            <div className="flex gap-4 pt-4 border-t">
              <button
                type="button"
                onClick={() => navigate('/farmer/products')}
                className="flex-1 btn-secondary py-4 font-bold"
              >
                Discard Changes
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 btn-primary py-4 font-bold flex items-center justify-center"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    {isEdit ? 'Update Product' : 'Add to Catalog'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Sidebar / Preview */}
        <div className="space-y-6">
          <div className="sticky top-24">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 ml-1">Live Preview</h3>
            <div className="card shadow-lg opacity-80 pointer-events-none scale-95 border-dashed border-2">
              <div className="aspect-[4/3] bg-gray-100 flex items-center justify-center overflow-hidden">
                {formData.image_url ? (
                  <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-5xl opacity-20">🥬</span>
                )}
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-gray-900">{formData.name || 'Product Title'}</h3>
                  {formData.is_organic && <span className="bg-emerald-500 text-white text-[8px] font-bold uppercase px-1.5 py-0.5 rounded">Organic</span>}
                </div>
                <p className="text-xs text-primary-600 font-bold mb-2 uppercase">{formData.category}</p>
                <div className="flex justify-between items-center mt-4">
                  <span className="font-bold text-gray-900">${parseFloat(formData.price_per_unit || 0).toFixed(2)} / {formData.unit}</span>
                  <span className="text-xs text-gray-400">{formData.quantity_available || 0} in stock</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
