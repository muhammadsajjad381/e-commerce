import { Routes, Route, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import StorefrontSidebar from './components/StorefrontSidebar'
import CommandPalette from './components/erp/CommandPalette'
import ToastContainer from './components/erp/ToastContainer'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'
import Login from './pages/Login'
import Register from './pages/Register'
import SearchResults from './pages/SearchResults'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import Category from './pages/Category'
import Orders from './pages/Orders'
import SellerDashboard from './pages/seller/SellerDashboard'
import ProductForm from './pages/seller/ProductForm'
import AdminPanel from './pages/admin/AdminPanel'

function App() {
  const location = useLocation()
  const sidebarPinned = useSelector((state) => state.ui.sidebarPinned)
  const isErpRoute =
    location.pathname.startsWith('/admin') || location.pathname.startsWith('/seller')

  return (
    <div
      className={`min-h-screen flex flex-col bg-slate-50 overflow-x-clip ${
        !isErpRoute ? `transition-all duration-200 ${sidebarPinned ? 'lg:pl-60' : 'lg:pl-[68px]'}` : ''
      }`}
    >
      {!isErpRoute && <StorefrontSidebar />}
      {!isErpRoute && <Navbar />}

      <div className="flex-1 min-w-0">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/category/:slug" element={<Category />} />
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route path="/seller/products/new" element={<ProductForm />} />
          <Route path="/seller/products/:id/edit" element={<ProductForm />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </div>

      {!isErpRoute && <Footer />}
      <CommandPalette />
      <ToastContainer />
    </div>
  )
}

export default App
