import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../api/client'
import { CheckCircle2, Package, ArrowRight, Calendar, MapPin, Printer } from 'lucide-react'

export default function GrocerOrderSuccess() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrder()
  }, [orderId])

  const loadOrder = async () => {
    try {
      const data = await api.getOrder(orderId)
      setOrder(data)
    } catch (error) {
      console.error('Failed to load order:', error)
    } finally {
      setLoading(false)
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
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <div className="mb-12">
        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl shadow-emerald-500/20 border-4 border-white">
          <CheckCircle2 className="w-12 h-12 text-emerald-600" />
        </div>
        <h1 className="text-4xl font-display font-bold text-gray-900 tracking-tight mb-4">Order Confirmed!</h1>
        <p className="text-gray-500 text-lg max-w-md mx-auto">
          Thank you for your business. Your order <span className="font-bold text-gray-900">#{orderId}</span> has been successfully placed with {order?.farmer?.business_name}.
        </p>
      </div>

      <div className="card p-8 shadow-xl shadow-gray-200/50 mb-10 text-left">
        <div className="flex justify-between items-center mb-8 pb-4 border-b">
          <h2 className="text-xl font-display font-bold text-gray-900">Receipt Details</h2>
          <button onClick={() => window.print()} className="text-primary-600 font-bold text-sm flex items-center hover:text-primary-700">
            <Printer className="w-4 h-4 mr-2" />
            Print Receipt
          </button>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Farm Information</p>
              <p className="font-bold text-gray-900 text-lg leading-tight">{order?.farmer?.business_name}</p>
              <div className="flex items-center text-gray-500 text-sm mt-1">
                <MapPin className="w-3 h-3 mr-1" />
                {order?.farmer?.city}, {order?.farmer?.state}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Estimated Delivery</p>
              <div className="flex items-center text-gray-900 font-bold">
                <Calendar className="w-4 h-4 mr-2 text-primary-500" />
                {order?.requested_delivery_date ? new Date(order.requested_delivery_date).toLocaleDateString() : 'TBD'}
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Delivery Address</p>
              <p className="text-sm text-gray-600 leading-relaxed font-medium">{order?.delivery_address}</p>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-6 border-t border-dashed">
          <div className="flex justify-between items-center text-xl">
            <span className="font-display font-bold text-gray-900">Total Paid</span>
            <span className="font-display font-bold text-primary-700">${order?.total.toFixed(2)}</span>
          </div>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">A copy of this receipt has been emailed to you.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/grocer/orders" className="btn-primary flex items-center justify-center px-10 py-4 shadow-xl shadow-primary-600/20">
          Track My Order
          <Package className="ml-2 w-5 h-5" />
        </Link>
        <Link to="/grocer/browse" className="btn-secondary flex items-center justify-center px-10 py-4">
          Keep Shopping
          <ArrowRight className="ml-2 w-5 h-5" />
        </Link>
      </div>

      <div className="mt-16 p-6 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col items-center">
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">What's Next?</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-2xl text-center">
          <NextStep icon="📧" title="Confirmation" text="Farmer receives your order" />
          <NextStep icon="📦" title="Fulfillment" text="Farmer packs your produce" />
          <NextStep icon="🚛" title="Arrival" text="Items delivered to your store" />
        </div>
      </div>
    </div>
  )
}

function NextStep({ icon, title, text }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-3xl mb-2">{icon}</span>
      <h3 className="font-bold text-gray-900 text-sm mb-1">{title}</h3>
      <p className="text-xs text-gray-500 leading-relaxed">{text}</p>
    </div>
  )
}
