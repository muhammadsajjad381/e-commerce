import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiSearch,
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiMenu,
  FiPackage,
  FiShield,
  FiLayers,
  FiCommand,
  FiLogOut,
  FiChevronDown,
  FiTruck,
} from 'react-icons/fi'
import CategoryDropdown from './CategoryDropdown'
import MobileDrawer from './MobileDrawer'
import SearchBar from './SearchBar'
import { setCommandPaletteOpen, addToast } from '../store/uiSlice'
import { logoutUser, switchRole } from '../store/authSlice'
import { formatCompactCurrency, getInitials } from '../utils/format'

function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [showMobileSearch, setShowMobileSearch] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()

  const cartItems = useSelector((state) => state.cart.items)
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0)
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0)

  const wishlistCount = useSelector((state) => state.wishlist.items.length)
  const settings = useSelector((state) => state.settings)
  const { user, isAuthenticated } = useSelector((state) => state.auth)

  const handleRoleSwitch = (role) => {
    dispatch(switchRole(role))
    setAccountOpen(false)
    dispatch(addToast({ title: `Role changed to ${role}`, message: 'Demo workspace permissions updated.', type: 'info' }))
    if (role === 'admin') navigate('/admin')
    else if (role === 'seller') navigate('/seller/dashboard')
  }

  return (
    <header className="w-full sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      {/* Enterprise Utility Top Bar */}
      <div className="bg-slate-950 text-slate-300 text-[11px]">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <FiTruck size={12} className="text-orange-400 shrink-0" />
            <span className="truncate">
              Free nationwide delivery over{' '}
              <strong className="text-white tabular-nums">
                Rs. {(settings.freeShippingFrom || 2000).toLocaleString()}
              </strong>{' '}
              · Promo <span className="font-mono text-orange-400">WELCOME10</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-4 shrink-0">
            <Link to="/orders" className="hover:text-white transition">
              Track Order
            </Link>
            <span className="text-slate-700">|</span>
            <Link to="/seller/dashboard" className="flex items-center gap-1 hover:text-orange-400 transition">
              <FiLayers size={11} />
              Seller Portal
            </Link>
            <span className="text-slate-700">|</span>
            <Link to="/admin" className="flex items-center gap-1 text-orange-400 hover:text-orange-300 font-semibold transition">
              <FiShield size={11} />
              Admin ERP
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-slate-700 hover:bg-slate-100"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
        >
          <FiMenu size={22} />
        </button>

        <Link to="/" className="flex items-center gap-2 shrink-0 group">
          <div className="lg:hidden w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white font-extrabold flex items-center justify-center text-sm shadow-md shadow-orange-600/20 group-hover:scale-105 transition">
            M
          </div>
          <div className="leading-none">
            <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
              Market<span className="text-orange-600">Hub</span>
            </span>
            <span className="hidden sm:block text-[9px] uppercase tracking-[0.14em] text-slate-400 font-semibold mt-0.5">
              Commerce & ERP
            </span>
          </div>
        </Link>

        <SearchBar className="hidden md:flex flex-1 max-w-2xl" />

        <button
          type="button"
          className="md:hidden ml-auto p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          onClick={() => setShowMobileSearch((v) => !v)}
          aria-label="Search"
        >
          <FiSearch size={20} />
        </button>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2 ml-auto shrink-0">
          <button
            type="button"
            onClick={() => dispatch(setCommandPaletteOpen(true))}
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition"
            title="Command Palette (Ctrl+K)"
          >
            <FiCommand size={13} />
            <kbd className="font-mono text-[10px]">K</kbd>
          </button>

          {/* Account / Role Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((v) => !v)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {isAuthenticated && user ? getInitials(user.name) : <FiUser size={14} />}
              </div>
              <div className="hidden xl:block leading-tight">
                <p className="text-[11px] font-semibold text-slate-900 max-w-[96px] truncate">
                  {isAuthenticated && user ? user.name : 'Sign In'}
                </p>
                <p className="text-[10px] text-slate-400 uppercase tracking-wide">
                  {isAuthenticated && user ? user.role : 'Account'}
                </p>
              </div>
              <FiChevronDown size={13} className="text-slate-400" />
            </button>

            {accountOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setAccountOpen(false)} />
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-40 animate-slide-up">
                  {isAuthenticated && user ? (
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold bg-orange-100 text-orange-700 rounded-full">
                        {user.role} mode
                      </span>
                    </div>
                  ) : (
                    <div className="p-3 border-b border-slate-100 flex gap-2">
                      <Link
                        to="/login"
                        onClick={() => setAccountOpen(false)}
                        className="flex-1 text-center py-1.5 bg-orange-600 text-white text-xs font-semibold rounded-lg hover:bg-orange-700"
                      >
                        Login
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setAccountOpen(false)}
                        className="flex-1 text-center py-1.5 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50"
                      >
                        Register
                      </Link>
                    </div>
                  )}

                  <div className="p-1.5 text-xs">
                    <p className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                      Switch Workspace Role
                    </p>
                    {['buyer', 'seller', 'admin'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleRoleSwitch(r)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg capitalize font-medium transition ${
                          user?.role === r
                            ? 'bg-orange-50 text-orange-700'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span>{r} view</span>
                        {user?.role === r && <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />}
                      </button>
                    ))}
                  </div>

                  <div className="p-1.5 border-t border-slate-100 text-xs">
                    <Link
                      to="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-slate-50"
                    >
                      <FiPackage size={13} /> My Orders
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-slate-50"
                    >
                      <FiUser size={13} /> Account Login Page
                    </Link>
                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(logoutUser())
                          setAccountOpen(false)
                          dispatch(addToast({ title: 'Signed out', type: 'info' }))
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      >
                        <FiLogOut size={13} /> Sign Out
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <Link
            to="/wishlist"
            className="relative p-2 rounded-xl text-slate-600 hover:text-orange-600 hover:bg-slate-100 transition"
            title="Wishlist"
          >
            <FiHeart size={19} />
            {wishlistCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-slate-900 text-white text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/orders"
            className="p-2 rounded-xl text-slate-600 hover:text-orange-600 hover:bg-slate-100 transition"
            title="Orders"
          >
            <FiPackage size={19} />
          </Link>

          <Link
            to="/cart"
            className="flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-orange-600 transition shadow-sm"
          >
            <div className="relative">
              <FiShoppingCart size={17} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-[16px] h-4 px-1 bg-orange-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums ring-2 ring-slate-900">
                  {cartCount}
                </span>
              )}
            </div>
            <div className="hidden lg:block leading-tight text-left">
              <p className="text-[9px] text-slate-300 uppercase font-medium">Cart</p>
              <p className="text-[11px] font-bold tabular-nums">
                {cartSubtotal > 0 ? formatCompactCurrency(cartSubtotal) : 'Rs. 0'}
              </p>
            </div>
          </Link>
        </div>

        {/* Mobile Cart */}
        <Link to="/cart" className="md:hidden relative p-2 rounded-lg text-slate-700">
          <FiShoppingCart size={21} />
          {cartCount > 0 && (
            <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-orange-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          )}
        </Link>
      </div>

      {/* Mobile Search */}
      {showMobileSearch && (
        <div className="md:hidden px-3 pb-3 border-t border-slate-100 pt-2.5 bg-white">
          <SearchBar
            placeholder="Search products, SKUs..."
            className="flex w-full"
            onSearch={() => setShowMobileSearch(false)}
          />
        </div>
      )}

      {/* Secondary Category Nav Bar */}
      <nav className="hidden md:block border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 h-11 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 text-xs font-medium text-slate-600">
            <CategoryDropdown />
            <Link to="/category/electronics" className="hover:text-orange-600 transition whitespace-nowrap">
              Electronics
            </Link>
            <Link to="/category/fashion" className="hover:text-orange-600 transition whitespace-nowrap">
              Fashion
            </Link>
            <Link to="/category/home-living" className="hover:text-orange-600 transition whitespace-nowrap">
              Home & Living
            </Link>
            <Link to="/category/sports" className="hover:text-orange-600 transition whitespace-nowrap">
              Sports
            </Link>
            <Link to="/search?q=pro" className="hover:text-orange-600 transition whitespace-nowrap">
              Enterprise Picks
            </Link>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Link
              to="/seller/dashboard"
              className="text-slate-600 hover:text-orange-600 font-medium whitespace-nowrap transition"
            >
              Sell on MarketHub
            </Link>
            <Link
              to="/admin"
              className="px-2.5 py-1 rounded-md bg-orange-50 text-orange-700 font-semibold hover:bg-orange-100 whitespace-nowrap transition"
            >
              Open ERP Suite
            </Link>
          </div>
        </div>
      </nav>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </header>
  )
}

export default Navbar
