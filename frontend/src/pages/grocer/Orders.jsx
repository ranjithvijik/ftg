import { useState, useEffect } from 'react'
import api from '../../api/client'
import OrderCard from '../../components/OrderCard'
import toast from 'react-hot-toast'
import { ClipboardList, Filter } from 'lucide-react'

const STATUS_FILTERS = [
  { value: '', label: 'All My Orders' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Processing' },
  { value: 'fulfilled', label: 'Ready for Pickup' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function GrocerOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    loadOrders()
  }, [statusFilter])

  const loadOrders = async () => {
    try {
      setLoading(true)
      const params = statusFilter ? { status: statusFilter } : {}
      const data = await api.listOrders(params)
      setOrders(data)
    } catch (error) {
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-display font-bold text-gray-900 tracking-tight">Order History</h1>
          <p className="text-gray-500 mt-2 text-lg font-medium">Track your produce orders from the field to your store.</p>
        </div>

        <div className="flex bg-white p-1.5 rounded-xl shadow-sm border border-gray-100 overflow-x-auto max-w-full">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${
                statusFilter === filter.value
                  ? 'bg-primary-600 text-white shadow-md shadow-primary-600/10'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="card p-24 text-center bg-gray-50/50 border-dashed border-2">
          <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mx-auto mb-6 border border-gray-100">
            <ClipboardList className="w-10 h-10 text-gray-200" />
          </div>
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">No orders found</h2>
          <p className="text-gray-500 max-w-sm mx-auto mb-8 font-medium">
            {statusFilter
              ? `You don't have any orders with the status "${statusFilter}" at the moment.`
              : "You haven't placed any orders yet. Start browsing the marketplace to find fresh produce!"}
          </p>
          {!statusFilter && (
             <Link to="/grocer/browse" className="btn-primary inline-flex items-center px-10 py-3 shadow-lg shadow-primary-600/20">
               Go to Marketplace
             </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              role="grocer"
              onUpdate={loadOrders}
            />
          ))}
        </div>
      )}
    </div>
  )
}
