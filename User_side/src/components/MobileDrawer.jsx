import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  FiX,
  FiUser,
  FiHeart,
  FiPackage,
  FiShoppingCart,
  FiHome,
  FiChevronDown,
  FiChevronRight,
  FiShield,
  FiLayers,
} from 'react-icons/fi'
import SearchBar from './SearchBar'
import { categories } from '../data/categories'
import { getInitials } from '../utils/format'

function MobileDrawer({ open, onClose }) {
  const [expanded, setExpanded] = useState(null)
  const user = useSelector((state) => state.auth.user)
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.qty, 0)
  )
  const wishlistCount = useSelector((state) => state.wishlist.items.length)

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  const drawer = (
    <div className="fixed inset-0 z-[120] lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
      {/* Full-viewport backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />

      {/* Full-height sliding drawer (rendered via portal outside sticky/blur header) */}
      <aside className="relative z-10 h-[100dvh] w-[85vw] max-w-[320px] bg-white shadow-2xl flex flex-col overflow-hidden animate-slide-left">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-4 h-16 bg-slate-950 text-white shrink-0">
          <Link to="/" onClick={onClose} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-600 text-white font-extrabold flex items-center justify-center text-sm shadow-md shadow-orange-600/30">
              M
            </div>
            <div>
              <p className="text-base font-extrabold tracking-tight leading-none">
                Market<span className="text-orange-500">Hub</span>
              </p>
              <p className="text-[9px] uppercase tracking-wider text-slate-400 font-medium mt-0.5">
                Commerce & ERP
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close navigation menu"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* User Summary */}
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center shrink-0">
              {getInitials(user?.name || 'MH')}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 truncate">{user?.name || 'Guest User'}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">{user?.role || 'visitor'}</p>
            </div>
            <Link to="/login" onClick={onClose} className="text-xs font-semibold text-orange-600 hover:underline shrink-0">
              Switch
            </Link>
          </div>

          <div className="p-3 border-b border-slate-200">
            <SearchBar placeholder="Search products, SKUs..." className="flex" onSearch={onClose} />
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-4 gap-1.5 p-3 border-b border-slate-200">
            <Link to="/" onClick={onClose} className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-slate-50 hover:bg-orange-50 text-[10px] font-semibold text-slate-700 transition">
              <FiHome size={16} className="text-slate-600" />
              Home
            </Link>
            <Link to="/orders" onClick={onClose} className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-slate-50 hover:bg-orange-50 text-[10px] font-semibold text-slate-700 transition">
              <FiPackage size={16} className="text-slate-600" />
              Orders
            </Link>
            <Link to="/wishlist" onClick={onClose} className="relative flex flex-col items-center gap-1 py-2.5 rounded-xl bg-slate-50 hover:bg-orange-50 text-[10px] font-semibold text-slate-700 transition">
              <FiHeart size={16} className="text-slate-600" />
              Saved
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-2 min-w-[14px] h-3.5 px-1 bg-slate-900 text-white text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link to="/cart" onClick={onClose} className="relative flex flex-col items-center gap-1 py-2.5 rounded-xl bg-slate-50 hover:bg-orange-50 text-[10px] font-semibold text-slate-700 transition">
              <FiShoppingCart size={16} className="text-slate-600" />
              Cart
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-2 min-w-[14px] h-3.5 px-1 bg-orange-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>

          {/* ERP Portals */}
          <div className="p-3 border-b border-slate-200 flex flex-col gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1">
              Enterprise Portals
            </p>
            <Link
              to="/admin"
              onClick={onClose}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition"
            >
              <FiShield size={15} className="text-orange-400 shrink-0" />
              Admin ERP Console
            </Link>
            <Link
              to="/seller/dashboard"
              onClick={onClose}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-orange-50 text-orange-700 border border-orange-200 text-xs font-semibold hover:bg-orange-100 transition"
            >
              <FiLayers size={15} className="shrink-0" />
              Seller Operations Portal
            </Link>
          </div>

          {/* Categories Accordion */}
          <div className="p-2 pb-6">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-3 py-1.5">
              Shop by Department
            </p>
            {categories.map((cat) => (
              <div key={cat.slug} className="border-b border-slate-100 last:border-0">
                <button
                  type="button"
                  onClick={() => setExpanded(expanded === cat.slug ? null : cat.slug)}
                  className="w-full flex items-center justify-between px-3 py-3 text-xs font-medium text-slate-800 hover:bg-slate-50 rounded-lg transition"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="text-base leading-none">{cat.icon}</span>
                    <span>{cat.name}</span>
                  </span>
                  {expanded === cat.slug ? <FiChevronDown size={15} /> : <FiChevronRight size={15} />}
                </button>
                {expanded === cat.slug && (
                  <ul className="pb-2 pl-10 pr-3 flex flex-col gap-0.5">
                    <li>
                      <Link
                        to={`/category/${cat.slug}`}
                        onClick={onClose}
                        className="block py-1.5 text-xs font-semibold text-orange-600"
                      >
                        All {cat.name}
                      </Link>
                    </li>
                    {cat.subcategories.map((sub) => (
                      <li key={sub.slug}>
                        <Link
                          to={`/category/${cat.slug}?sub=${sub.slug}`}
                          onClick={onClose}
                          className="block py-1.5 text-xs text-slate-600 hover:text-orange-600"
                        >
                          {sub.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 shrink-0">
          <Link
            to="/login"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-orange-400 transition"
          >
            <FiUser size={14} /> Account & Sign In
          </Link>
        </div>
      </aside>
    </div>
  )

  return createPortal(drawer, document.body)
}

export default MobileDrawer
