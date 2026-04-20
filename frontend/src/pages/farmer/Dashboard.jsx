import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { Package, ClipboardList, TrendingUp, Plus, ArrowRight, Clock, CheckCircle, AlertCircle } from 'lucide-react'

export default function FarmerDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    products: 0,
    pendingOrders: 0,
    totalRevenue: 0,
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const [products, orders] = await Promise.all([
        api.getMyProducts(),
        api.listOrders({ limit: 5 }),
      ])

      const pendingOrders = orders.filter(o => o.status === 'pending').length
      const totalRevenue = orders
        .filter(o => o.status === 'completed')
        .reduce((sum, o) => sum + o.subtotal, 0)

      setStats({
        products: products.length,
        pendingOrders,
        totalRevenue,
      })
      setRecentOrders(orders)
    } catch (error) {
      console.error('Failed to load dashboard:', error)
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Welcome */}
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 tracking-tight">
            Welcome back, {user.business_name}!
          </h1>
          <p className="text-gray-500 mt-1">Here's a snapshot of your farm's performance today.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/farmer/products/new" className="btn-primary flex items-center shadow-lg shadow-primary-600/20">
            <Plus className="w-5 h-5 mr-2" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard
          title="Products Catalog"
          value={stats.products}
          icon={<Package className="w-6 h-6 text-blue-600" />}
          bgColor="bg-blue-50"
          link="/farmer/products"
          linkText="Manage Inventory"
        />
        <StatCard
          title="Orders Pending"
          value={stats.pendingOrders}
          icon={<ClipboardList className="w-6 h-6 text-amber-600" />}
          bgColor="bg-amber-50"
          link="/farmer/orders"
          linkText="View Orders"
          highlight={stats.pendingOrders > 0}
        />
        <StatCard
          title="Total Revenue"
          value={`$${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
          icon={<TrendingUp className="w-6 h-6 text-emerald-600" />}
          bgColor="bg-emerald-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2">
          <div className="card h-full">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
              <h2 className="text-xl font-display font-bold text-gray-900">Recent Orders</h2>
              <Link to="/farmer/orders" className="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center">
                View All <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            
            {recentOrders.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ClipboardList className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">No orders yet</h3>
                <p className="text-gray-500 max-w-xs mx-auto mt-1">Once grocers start ordering your produce, they'll appear right here.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-[10px] uppercase tracking-wider font-bold text-gray-400 border-b">
                    <tr>
                      <th className="px-6 py-4">Order Details</th>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-6 py-4 text-right">Total</th>
                      <th className="px-6 py-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-900">#{order.id}</p>
                          <p className="text-xs text-gray-500 flex items-center mt-0.5">
                            <Clock className="w-3 h-3 mr-1" />
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-gray-900">{order.grocer?.business_name}</p>
                          <p className="text-xs text-gray-500">{order.grocer?.city}</p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <p className="font-bold text-primary-700">${order.total.toFixed(2)}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center">
                            <span className={`badge ${
                              order.status === 'pending' ? 'badge-yellow' :
                              order.status === 'confirmed' ? 'badge-blue' :
                              order.status === 'fulfilled' ? 'badge-green' :
                              'badge-gray'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Quick Tips / Small Actions */}
        <div className="space-y-6">
          <div className="card p-6 bg-primary-900 text-white shadow-xl shadow-primary-900/20">
            <h3 className="text-xl font-display font-bold mb-3 flex items-center">
              <TrendingUp className="w-6 h-6 mr-2 text-primary-400" />
              Growth Tip
            </h3>
            <p className="text-primary-100 text-sm leading-relaxed mb-4">
              Organic products have seen a <span className="text-primary-300 font-bold">24% increase</span> in demand this month. Consider highlighting your organic certifications!
            </p>
            <Link to="/farmer/products" className="text-sm font-bold text-white flex items-center group">
              Update Products <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center">
              <AlertCircle className="w-5 h-5 mr-2 text-gray-400" />
              Checklist
            </h3>
            <ul className="space-y-4">
              <ChecklistItem done={stats.products > 0} text="List your first product" />
              <ChecklistItem done={false} text="Upload a farm profile photo" />
              <ChecklistItem done={false} text="Set your delivery locations" />
              <ChecklistItem done={stats.pendingOrders === 0} text="Clear pending orders" />
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, bgColor, link, linkText, highlight }) {
  const content = (
    <div className={`card p-6 relative transition-all duration-300 ${highlight ? 'ring-2 ring-amber-500 bg-amber-50/30' : 'hover:shadow-lg hover:-translate-y-0.5'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${bgColor}`}>
          {icon}
        </div>
        {highlight && (
          <span className="flex h-3 w-3 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
          </span>
        )}
      </div>
      <div>
        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">{title}</h3>
        <p className="text-3xl font-display font-bold text-gray-900 mt-1">{value}</p>
        
        {linkText && (
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center text-primary-600 text-sm font-bold group">
            {linkText}
            <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </div>
        )}
      </div>
    </div>
  )

  return link ? <Link to={link}>{content}</Link> : content
}

function ChecklistItem({ done, text }) {
  return (
    <li className="flex items-center text-sm">
      {done ? (
        <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 flex-shrink-0" />
      ) : (
        <div className="w-5 h-5 border-2 border-gray-200 rounded-full mr-3 flex-shrink-0" />
      )}
      <span className={done ? 'text-gray-400 line-through' : 'text-gray-700 font-medium'}>{text}</span>
    </li>
  )
}
