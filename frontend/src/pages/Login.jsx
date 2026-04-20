import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Mail, Lock, ArrowRight } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await login(email, password)
      toast.success('Welcome back!')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gray-50">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="inline-block p-3 bg-white rounded-2xl shadow-sm mb-4">
            <span className="text-4xl">🌾</span>
          </div>
          <h1 className="text-4xl font-display font-bold text-gray-900">Welcome Back</h1>
          <p className="text-gray-500 mt-2">Sign in to manage your local produce marketplace</p>
        </div>

        <div className="card p-8 shadow-xl shadow-gray-200/50">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-11 py-3"
                  placeholder="name@business.com"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5 ml-1">
                <label className="block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <a href="#" className="text-xs font-medium text-primary-600 hover:text-primary-700">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-11 py-3"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-lg font-semibold flex items-center justify-center group"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Don't have an account yet?{' '}
              <Link to="/register" className="text-primary-600 hover:text-primary-700 font-bold decoration-primary-200 decoration-2 underline-offset-4 hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
        
        {/* Helper info */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="p-4 bg-white/50 rounded-xl border border-gray-100 text-center">
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Demo Farmer</p>
            <p className="text-xs text-gray-600 font-medium truncate">farmer@demo.com</p>
          </div>
          <div className="p-4 bg-white/50 rounded-xl border border-gray-100 text-center">
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">Demo Grocer</p>
            <p className="text-xs text-gray-600 font-medium truncate">grocer@demo.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}
