import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }

    try {
      const userData = await api.getMe()
      setUser(userData)
    } catch (error) {
      localStorage.removeItem('token')
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    const data = await api.login({ email, password })
    localStorage.setItem('token', data.access_token)
    setUser(data.user)
    
    if (data.user.role === 'farmer') {
      navigate('/farmer/dashboard')
    } else {
      navigate('/grocer/browse')
    }
  }

  const register = async (userData) => {
    const data = await api.register(userData)
    localStorage.setItem('token', data.access_token)
    setUser(data.user)
    
    if (data.user.role === 'farmer') {
      navigate('/farmer/dashboard')
    } else {
      navigate('/grocer/browse')
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    navigate('/login')
  }

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isFarmer: user?.role === 'farmer',
    isGrocer: user?.role === 'grocer',
    login,
    register,
    logout,
    checkAuth,
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
