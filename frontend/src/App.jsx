import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

// Public Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'

// Farmer Pages
import FarmerDashboard from './pages/farmer/Dashboard'
import FarmerProducts from './pages/farmer/Products'
import FarmerProductForm from './pages/farmer/ProductForm'
import FarmerOrders from './pages/farmer/Orders'

// Grocer Pages
import GrocerBrowse from './pages/grocer/Browse'
import GrocerFarmDetail from './pages/grocer/FarmDetail'
import GrocerCart from './pages/grocer/Cart'
import GrocerCheckout from './pages/grocer/Checkout'
import GrocerOrderSuccess from './pages/grocer/OrderSuccess'
import GrocerOrders from './pages/grocer/Orders'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Public Routes */}
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        {/* Farmer Routes */}
        <Route path="farmer" element={<ProtectedRoute role="farmer" />}>
          <Route path="dashboard" element={<FarmerDashboard />} />
          <Route path="products" element={<FarmerProducts />} />
          <Route path="products/new" element={<FarmerProductForm />} />
          <Route path="products/:id/edit" element={<FarmerProductForm />} />
          <Route path="orders" element={<FarmerOrders />} />
        </Route>

        {/* Grocer Routes */}
        <Route path="grocer" element={<ProtectedRoute role="grocer" />}>
          <Route path="browse" element={<GrocerBrowse />} />
          <Route path="farm/:id" element={<GrocerFarmDetail />} />
          <Route path="cart" element={<GrocerCart />} />
          <Route path="checkout/:farmerId" element={<GrocerCheckout />} />
          <Route path="order-success/:orderId" element={<GrocerOrderSuccess />} />
          <Route path="orders" element={<GrocerOrders />} />
        </Route>

        {/* 404 Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
