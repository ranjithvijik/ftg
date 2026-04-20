import { useState } from 'react'
import api from '../api/client'
import toast from 'react-hot-toast'
import { Calendar, Package, MapPin, DollarSign } from 'lucide-react'

export default function OrderCard({ order, role, onUpdate }) {
  const [updating, setUpdating] = useState(false)

  const statusColors = {
    pending: 'badge-yellow',
    confirmed: 'badge-blue',
    fulfilled: 'badge-green',
    completed: 'badge-gray',
    cancelled: 'badge-red',
  }

  const statusLabels = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    fulfilled: 'Ready',
    completed: 'Completed',
    cancelled: 'Cancelled',
  }

  const getActions = () => {
    if (role === 'farmer') {
      if (order.status === 'pending') {
        return [
          { status: 'confirmed', label: 'Confirm Order', variant: 'primary' },
          { status: 'cancelled', label: 'Decline', variant: 'danger' },
        ]
      }
      if (order.status === 'confirmed') {
        return [
          { status: 'fulfilled', label: 'Mark Ready', variant: 'primary' },
        ]
      }
    } else {
      if (order.status === 'fulfilled') {
        return [
          { status: 'completed', label: 'Confirm Received', variant: 'primary' },
        ]
      }
      if (order.status === 'pending') {
        return [
          { status: 'cancelled', label: 'Cancel Order', variant: 'danger' },
        ]
      }
    }
    return []
  }

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true)
    try {
      await api.updateOrderStatus(order.id, newStatus)
      toast.success(`Order ${newStatus}`)
      onUpdate()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setUpdating(false)
    }
  }

  const actions = getActions()

  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-lg">Order #{order.id}</h3>
          <p className="text-xs text-gray-500 flex items-center mt-1">
            <Calendar className="w-3 h-3 mr-1" />
            {new Date(order.created_at).toLocaleDateString()}
          </p>
        </div>
        <span className={`badge ${statusColors[order.status]}`}>
          {statusLabels[order.status]}
        </span>
      </div>

      <div className="p-4">
        {/* Party Info */}
        <div className="mb-4 text-sm">
          {role === 'farmer' ? (
            <div className="flex items-start">
              <User className="w-4 h-4 mr-2 text-gray-400 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">{order.grocer?.business_name}</p>
                <p className="text-gray-500 text-xs">{order.grocer?.email}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-start">
              <span className="mr-2 mt-0.5">🌾</span>
              <div>
                <p className="font-medium text-gray-900">{order.farmer?.business_name}</p>
                <p className="text-gray-500 text-xs">{order.farmer?.city}, {order.farmer?.state}</p>
              </div>
            </div>
          )}
        </div>

        {/* Address & Notes */}
        <div className="space-y-2 mb-4 text-sm bg-gray-50 p-3 rounded-lg border border-gray-100">
          <div className="flex items-start">
            <MapPin className="w-4 h-4 mr-2 text-gray-400 mt-0.5" />
            <p className="text-gray-600 leading-tight">{order.delivery_address}</p>
          </div>
          {order.notes && (
            <div className="flex items-start">
              <Info className="w-4 h-4 mr-2 text-primary-400 mt-0.5" />
              <p className="text-gray-600 italic">"{order.notes}"</p>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="border-t pt-4 mb-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Items</h4>
          <ul className="space-y-2">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-700">
                  <span className="font-medium">{item.product?.name || 'Product'}</span>
                  <span className="text-gray-400 mx-1">×</span>
                  {item.quantity} {item.product?.unit}
                </span>
                <span className="font-semibold text-gray-900">${item.total_price.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <div className="space-y-1 text-sm pt-4 border-t">
          <div className="flex justify-between text-gray-500">
            <span>Subtotal</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>Platform Fee</span>
            <span>${order.platform_fee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-base pt-1 text-primary-900">
            <span>Total</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
        </div>

        {/* Actions */}
        {actions.length > 0 && (
          <div className="flex gap-2 mt-6">
            {actions.map((action) => (
              <button
                key={action.status}
                onClick={() => handleStatusUpdate(action.status)}
                disabled={updating}
                className={`flex-1 ${
                  action.variant === 'primary' ? 'btn-primary' :
                  action.variant === 'danger' ? 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100' :
                  'btn-secondary'
                }`}
              >
                {updating ? '...' : action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
