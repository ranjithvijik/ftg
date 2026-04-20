import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import toast from 'react-hot-toast'
import { ArrowLeft, MapPin, CreditCard, Lock, ShieldCheck, Mail, ShoppingBasket, Truck } from 'lucide-react'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)

function CheckoutForm({ farmerId, items, subtotal, platformFee, total }) {
  const stripe = useStripe()
  const elements = useElements()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { clearCart } = useCart()
  
  const [loading, setLoading] = useState(false)
  const [address, setAddress] = useState(user.address || '')
  const [notes, setNotes] = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!stripe || !elements) return

    setLoading(true)

    try {
      // 1. Create order on backend
      const order = await api.createOrder({
        farmer_id: parseInt(farmerId),
        items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
        delivery_address: address,
        requested_delivery_date: deliveryDate || null,
        notes: notes,
      })

      // 2. Create payment intent
      const { client_secret } = await api.createPaymentIntent(order.id)

      // 3. Confirm payment with Stripe
      const result = await stripe.confirmCardPayment(client_secret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: user.business_name,
            email: user.email,
          },
        },
      })

      if (result.error) {
        toast.error(result.error.message)
      } else {
        if (result.paymentIntent.status === 'succeeded') {
          toast.success('Payment successful!')
          await clearCart() // Optional: clear entire cart or just these items (backend already clears specific items)
          navigate(`/grocer/order-success/${order.id}`)
        }
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
      <div className="lg:col-span-2 space-y-8">
        {/* Shipping Info */}
        <div className="card p-8 shadow-xl shadow-gray-200/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600">
              <Truck className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-display font-bold text-gray-900">Delivery Details</h2>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                Delivery Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="input pl-11 py-3 h-24"
                  placeholder="Street address, City, State, ZIP"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                  Requested Date
                </label>
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="input py-3"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                  Special Instructions
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input py-3"
                  placeholder="Gate codes, delivery hours, etc."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="card p-8 shadow-xl shadow-gray-200/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600">
              <CreditCard className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-display font-bold text-gray-900">Secure Payment</h2>
          </div>

          <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200 mb-6">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#111827',
                    '::placeholder': { color: '#9ca3af' },
                    fontFamily: 'Inter, sans-serif',
                  },
                },
              }}
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
            <Lock className="w-3 h-3" />
            Your payment data is encrypted and secure.
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="space-y-6">
        <div className="card p-8 shadow-xl shadow-gray-200/50">
          <h2 className="text-xl font-display font-bold text-gray-900 mb-6">Order Summary</h2>
          
          <div className="max-h-60 overflow-y-auto mb-6 pr-2 space-y-4">
            {items.map(item => (
              <div key={item.id} className="flex justify-between items-start text-sm">
                <div className="flex-1 pr-4">
                  <p className="font-bold text-gray-900 leading-tight">{item.product.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.quantity} {item.product.unit} × ${item.product.price_per_unit.toFixed(2)}</p>
                </div>
                <span className="font-bold text-gray-900">${(item.quantity * item.product.price_per_unit).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-6 border-t border-dashed">
            <div className="flex justify-between text-gray-500 text-sm">
              <span className="font-medium">Subtotal</span>
              <span className="font-bold text-gray-900">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500 text-sm">
              <span className="font-medium">Platform Fee (5%)</span>
              <span className="font-bold text-gray-900">${platformFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-xl pt-4 border-t border-gray-100">
              <span className="font-display font-bold text-gray-900">Total</span>
              <span className="font-display font-bold text-primary-700">${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !stripe}
            className="btn-primary w-full py-4 text-lg font-bold flex items-center justify-center mt-8 shadow-xl shadow-primary-600/20"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5 mr-2" />
                Pay & Place Order
              </>
            )}
          </button>

          <p className="text-[10px] text-center text-gray-400 mt-4 uppercase tracking-widest font-bold">
            Guaranteed Secure Transaction
          </p>
        </div>
      </div>
    </form>
  )
}

export default function GrocerCheckout() {
  const { farmerId } = useParams()
  const { getCartByFarmer } = useCart()
  const groups = getCartByFarmer()
  const farmGroup = groups.find(g => g.farmerId === parseInt(farmerId))

  if (!farmGroup) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-display font-bold mb-4">Store not found in cart</h1>
        <Link to="/grocer/cart" className="btn-primary inline-flex items-center">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Cart
        </Link>
      </div>
    )
  }

  const platformFee = farmGroup.subtotal * 0.05
  const total = farmGroup.subtotal + platformFee

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/grocer/cart" className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-primary-600 mb-8 group transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Cart
      </Link>

      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-gray-900 tracking-tight">Checkout</h1>
        <p className="text-gray-500 mt-2 text-lg">Order from <span className="text-primary-600 font-bold">{farmGroup.farmerName}</span></p>
      </div>

      <Elements stripe={stripePromise}>
        <CheckoutForm
          farmerId={farmerId}
          items={farmGroup.items}
          subtotal={farmGroup.subtotal}
          platformFee={platformFee}
          total={total}
        />
      </Elements>
    </div>
  )
}
