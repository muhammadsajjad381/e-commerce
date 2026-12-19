import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiHome,
  FiMonitor,
  FiShoppingBag,
  FiHeart,
  FiShoppingCart,
  FiPackage,
  FiShield,
  FiLayers,
  FiCommand,
  FiPlus,
  FiTag,
  FiLock,
  FiUnlock,
  FiGrid,
} from 'react-icons/fi'
import { setCommandPaletteOpen, toggleSidebarPinned } from '../store/uiSlice'
import { getInitials } from '../utils/format'

function StorefrontSidebar() {
  const location = useLocation()
  const dispatch = useDispatch()
  const pinned = useSelector((state) => state.ui.sidebarPinned)
  const user = useSelector((state) => state.auth.user)
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.qty, 0)
  )
  const wishlistCount = useSelector((state) => state.wishlist.items.length)
  const pendingOrders = useSelector((state) =>
    state.orders.items.filter((o) => o.status === 'processing').length
  )

  const [hovered, setHovered] = useState(false)
  const expanded = pinned || hovered

  const groups = [
    {
      label: 'Marketplace',
      items: [
        { label: 'Storefront', to: '/', icon: FiHome, match: (p) => p === '/' },
        { label: 'Electronics', to: '/category/electronics', icon: FiMonitor, match: (p) => p.startsWith('/category/electronics') },
        { label: 'Fashion', to: '/category/fashion', icon: FiShoppingBag, match: (p) => p.startsWith('/category/fashion') },
        { label: 'Home & Living', to: '/category/home-living', icon: FiGrid, match: (p) => p.startsWith('/category/home-living') },
        { label: 'Deals & Pro', to: '/search?q=pro', icon: FiTag, match: (p) => p.startsWith('/search') },
      ],
    },
    {
      label: 'My Commerce',
      items: [
        { label: 'My Orders', to: '/orders', icon: FiPackage, badge: pendingOrders, match: (p) => p.startsWith('/orders') },
        { label: 'Wishlist', to: '/wishlist', icon: FiHeart, badge: wishlistCount, match: (p) => p.startsWith('/wishlist') },
        { label: 'Shopping Cart', to: '/cart', icon: FiShoppingCart, badge: cartCount, match: (p) => p.startsWith('/cart') || p.startsWith('/checkout') },
      ],
    },
    {
      label: 'ERP Suite',
      items: [
        { label: 'Admin ERP', to: '/admin', icon: FiShield, accent: true, match: (p) => p.startsWith('/admin') },
        { label: 'Seller Portal', to: '/seller/dashboard', icon: FiLayers, match: (p) => p.startsWith('/seller/dashboard') },
        { label: 'Add New SKU', to: '/seller/products/new', icon: FiPlus, match: (p) => p.startsWith('/seller/products/new') },
      ],
    },
  ]

  return (
    <aside
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`hidden lg:flex flex-col fixed top-0 left-0 h-[100dvh] z-[70] bg-slate-950 text-slate-300 border-r border-slate-800/90 transition-all duration-200 ease-out select-none ${
        expanded ? 'w-60 shadow-2xl shadow-slate-950/50' : 'w-[68px]'
      }`}
    >
      {/* Brand */}
      <div className="h-16 px-3.5 flex items-center justify-between border-b border-slate-800/80 shrink-0 overflow-hidden">
        <Link to="/" className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white font-extrabold flex items-center justify-center text-sm shadow-lg shadow-orange-600/25 shrink-0">
            M
          </div>
          <div
            className={`min-w-0 transition-opacity duration-150 ${
              expanded ? 'opacity-100' : 'opacity-0 pointer-events-none w-0'
            }`}
          >
            <p className="text-sm font-extrabold text-white leading-tight whitespace-nowrap">
              Market<span className="text-orange-500">Hub</span>
            </p>
            <p className="text-[9px] uppercase tracking-wider text-slate-400 font-medium whitespace-nowrap">
              Commerce & ERP
            </p>
          </div>
        </Link>

        {expanded && (
          <button
            type="button"
            onClick={() => dispatch(toggleSidebarPinned())}
            title={pinned ? 'Unpin (hover to expand)' : 'Pin sidebar open'}
            className={`p-1.5 rounded-lg transition shrink-0 ${
              pinned ? 'text-orange-400 bg-slate-800' : 'text-slate-500 hover:text-white hover:bg-slate-800'
            }`}
          >
            {pinned ? <FiLock size={13} /> : <FiUnlock size={13} />}
          </button>
        )}
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 overflow-y-auto dark-scroll py-3 px-2.5 flex flex-col gap-4">
        {groups.map((grp) => (
          <div key={grp.label}>
            <p
              className={`px-2.5 mb-1.5 text-[10px] uppercase tracking-wider font-semibold text-slate-500 whitespace-nowrap overflow-hidden transition-all duration-150 ${
                expanded ? 'opacity-100 h-4' : 'opacity-0 h-0 mb-0'
              }`}
            >
              {grp.label}
            </p>
            <div className="flex flex-col gap-1">
              {grp.items.map((item) => {
                const Icon = item.icon
                const active = item.match(location.pathname)
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    title={!expanded ? item.label : undefined}
                    className={`relative flex items-center h-10 rounded-xl text-xs font-medium transition overflow-hidden ${
                      expanded ? 'px-3 gap-3 justify-between' : 'px-0 justify-center'
                    } ${
                      active
                        ? 'bg-orange-600 text-white shadow-sm shadow-orange-600/30'
                        : item.accent
                        ? 'text-orange-400 hover:bg-slate-800/90 hover:text-orange-300'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                    }`}
                  >
                    <div className={`flex items-center min-w-0 ${expanded ? 'gap-3' : 'justify-center'}`}>
                      <Icon size={17} className="shrink-0" />
                      {expanded && <span className="truncate whitespace-nowrap">{item.label}</span>}
                    </div>

                    {item.badge > 0 && expanded && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full tabular-nums shrink-0 ${
                          active ? 'bg-white/20 text-white' : 'bg-slate-800 text-orange-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}

                    {item.badge > 0 && !expanded && (
                      <span className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-orange-500 ring-2 ring-slate-950" />
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Tools & Profile */}
      <div className="p-2.5 border-t border-slate-800/80 flex flex-col gap-2 shrink-0">
        <button
          type="button"
          onClick={() => dispatch(setCommandPaletteOpen(true))}
          title={!expanded ? 'Command Palette (Ctrl+K)' : undefined}
          className={`flex items-center h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-medium transition ${
            expanded ? 'px-3 justify-between' : 'justify-center'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <FiCommand size={15} className="text-orange-400 shrink-0" />
            {expanded && <span className="whitespace-nowrap">Quick Search</span>}
          </span>
          {expanded && (
            <kbd className="px-1.5 py-0.5 text-[9px] font-mono bg-slate-950 border border-slate-700 rounded text-slate-400">
              Ctrl K
            </kbd>
          )}
        </button>

        <Link
          to="/login"
          title={!expanded ? user?.name || 'Account' : undefined}
          className={`flex items-center h-11 rounded-xl bg-slate-900/70 hover:bg-slate-800/80 transition overflow-hidden ${
            expanded ? 'px-2.5 gap-2.5' : 'justify-center'
          }`}
        >
          <div className="w-8 h-8 rounded-lg bg-orange-600/20 text-orange-400 font-bold text-xs flex items-center justify-center shrink-0">
            {getInitials(user?.name || 'MH')}
          </div>
          {expanded && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate whitespace-nowrap">
                {user?.name || 'Sign In'}
              </p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wide truncate whitespace-nowrap">
                {user?.role || 'Account'}
              </p>
            </div>
          )}
        </Link>
      </div>
    </aside>
  )
}

export default StorefrontSidebar
