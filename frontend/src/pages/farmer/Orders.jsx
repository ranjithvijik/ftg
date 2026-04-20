import { useState, useEffect } from 'react'
import api from '../../api/client'
import OrderCard from '../../components/OrderCard'
import toast from 'react-hot-toast'
import { Filter, ClipboardList, Search, ChevronDown } from 'lucide-react'

const STATUS_FILTERS = [
  { value: '', label: 'All Orders' },
  { value: 'pending', label: 'New Orders' },
  { value: 'confirmed', label: 'Processing' },
  { value: 'fulfilled', label: 'Ready' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function FarmerOrders() {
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
          <h1 className="text-3xl font-display font-bold text-gray-900 tracking-tight">Incoming Orders</h1>
          <p className="text-gray-500 mt-1">Manage and fulfill orders from local businesses.</p>
        </div>

        <div className="flex bg-white p-1.5 rounded-xl shadow-sm border border-gray-100 overflow-x-auto max-w-full">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${
                statusFilter === filter.value
                  ? 'bg-primary-600 text-white shadow-md'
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
        <div className="card p-20 text-center bg-gray-50/50">
          <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mx-auto mb-6 border border-gray-100">
            <ClipboardList className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">No orders found</h2>
          <p className="text-gray-500 max-w-sm mx-auto">
            {statusFilter
              ? `You don't have any orders with the status "${statusFilter}" at the moment.`
              : 'Waiting for your first order? Make sure your products are listed and in stock!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              role="farmer"
              onUpdate={loadOrders}
            />
          ))}
        </div>
      )}
    </div>
  )
}
