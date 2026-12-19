import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiMenu,
  FiX,
  FiSearch,
  FiBell,
  FiArrowLeft,
  FiAlertTriangle,
  FiClock,
  FiShield,
  FiLock,
  FiUnlock,
} from 'react-icons/fi'
import { setCommandPaletteOpen, toggleSidebarPinned, addToast } from '../../store/uiSlice'
import { switchRole } from '../../store/authSlice'
import { getInitials } from '../../utils/format'

function ErpShell({
  portalName = 'Admin ERP',
  portalSubtitle = 'Enterprise Suite',
  navGroups = [],
  activeId,
  onSelectNav,
  pageTitle,
  pageDescription,
  headerActions,
  children,
}) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const pinned = useSelector((state) => state.ui.sidebarPinned)
  const user = useSelector((state) => state.auth.user)
  const products = useSelector((state) => state.products.items)
  const orders = useSelector((state) => state.orders.items)

  const [hovered, setHovered] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  // Desktop sidebar defaults to icons-only and expands smoothly on hover (unless pinned open)
  const expanded = pinned || hovered

  const lowStockItems = products.filter((p) => p.stock <= (p.reorderPoint || 5))
  const pendingOrders = orders.filter((o) => o.status === 'processing')
  const alertCount = lowStockItems.length + pendingOrders.length

  useEffect(() => {
    if (!mobileOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileOpen])

  const handleRoleSwitch = (role) => {
    dispatch(switchRole(role))
    dispatch(
      addToast({
        title: `Switched to ${role.charAt(0).toUpperCase() + role.slice(1)}`,
        message: 'Workspace permissions updated.',
        type: 'info',
      })
    )
    if (role === 'admin') navigate('/admin')
    else if (role === 'seller') navigate('/seller/dashboard')
    else navigate('/')
  }

  const sidebarContent = (isOpen, isMobile = false) => (
    <div className="flex flex-col h-full bg-slate-950 text-slate-300 select-none">
      {/* Brand Header */}
      <div className="h-16 px-3.5 flex items-center justify-between border-b border-slate-800/80 shrink-0 overflow-hidden">
        <Link to="/" className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white font-extrabold flex items-center justify-center text-sm shadow-lg shadow-orange-600/25 shrink-0">
            M
          </div>
          {isOpen && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-white leading-tight whitespace-nowrap">
                Market<span className="text-orange-500">Hub</span>
              </p>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium whitespace-nowrap">
                {portalName}
              </p>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close ERP menu"
          >
            <FiX size={18} />
          </button>
        ) : (
          isOpen && (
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
          )
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto overscroll-contain dark-scroll py-3 px-2.5 flex flex-col gap-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            {isOpen && (
              <p className="px-2.5 mb-1.5 text-[10px] uppercase tracking-wider font-semibold text-slate-500 whitespace-nowrap">
                {group.label}
              </p>
            )}
            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive = item.id === activeId
                const handleClick = () => {
                  if (item.to) navigate(item.to)
                  else if (onSelectNav) onSelectNav(item.id)
                  setMobileOpen(false)
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={handleClick}
                    title={!isOpen ? item.label : undefined}
                    className={`relative w-full flex items-center h-10 rounded-xl text-xs font-medium transition overflow-hidden ${
                      isOpen ? 'px-3 justify-between gap-2.5' : 'justify-center px-0'
                    } ${
                      isActive
                        ? 'bg-orange-600 text-white shadow-sm shadow-orange-600/30'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                    }`}
                  >
                    <div className={`flex items-center min-w-0 ${isOpen ? 'gap-3' : 'justify-center'}`}>
                      <Icon size={17} className="shrink-0" />
                      {isOpen && <span className="truncate whitespace-nowrap">{item.label}</span>}
                    </div>
                    {isOpen && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full tabular-nums shrink-0 ${
                          isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-orange-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {!isOpen && item.badge > 0 && (
                      <span className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-orange-500 ring-2 ring-slate-950" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Link & User Profile */}
      <div className="p-2.5 border-t border-slate-800/80 flex flex-col gap-2 shrink-0">
        <Link
          to="/"
          title={!isOpen ? 'Back to Storefront' : undefined}
          className={`flex items-center h-9 rounded-xl text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 transition ${
            isOpen ? 'px-3 gap-2.5 justify-center' : 'justify-center'
          }`}
        >
          <FiArrowLeft size={15} className="shrink-0" />
          {isOpen && <span className="whitespace-nowrap">Back to Storefront</span>}
        </Link>

        <div
          className={`flex items-center h-11 rounded-xl bg-slate-900/70 overflow-hidden ${
            isOpen ? 'px-2.5 gap-2.5' : 'justify-center'
          }`}
        >
          <div className="w-8 h-8 rounded-lg bg-orange-600/20 text-orange-400 font-bold text-xs flex items-center justify-center shrink-0">
            {getInitials(user?.name || 'MH')}
          </div>
          {isOpen && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate whitespace-nowrap">{user?.name || 'Guest'}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wide truncate whitespace-nowrap">
                {user?.role || 'viewer'} · {portalSubtitle}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const mobileDrawer =
    mobileOpen &&
    createPortal(
      <div className="fixed inset-0 z-[120] lg:hidden flex" role="dialog" aria-modal="true" aria-label="ERP navigation">
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] animate-fade-in"
          onClick={() => setMobileOpen(false)}
        />
        <aside className="relative z-10 h-[100dvh] w-[80vw] max-w-[280px] shadow-2xl animate-slide-left">
          {sidebarContent(true, true)}
        </aside>
      </div>,
      document.body
    )

  return (
    <div className={`min-h-screen flex bg-slate-50 text-slate-900 transition-all duration-200 ${pinned ? 'lg:pl-60' : 'lg:pl-[68px]'}`}>
      {/* Desktop Hover-Collapsible Sidebar (icons only when not hovered) */}
      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`hidden lg:block fixed top-0 left-0 h-[100dvh] z-[70] border-r border-slate-800/90 transition-all duration-200 ease-out ${
          expanded ? 'w-60 shadow-2xl shadow-slate-950/50' : 'w-[68px]'
        }`}
      >
        {sidebarContent(expanded, false)}
      </aside>

      {/* Mobile Full-Height Drawer Portal */}
      {mobileDrawer}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Command Bar */}
        <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open ERP navigation"
            >
              <FiMenu size={20} />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 min-w-0">
              <span className="font-medium text-slate-400">{portalName}</span>
              <span>/</span>
              <span className="font-semibold text-slate-900 truncate">{pageTitle}</span>
            </div>
            <span className="sm:hidden text-sm font-bold text-slate-900 truncate">{pageTitle}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => dispatch(setCommandPaletteOpen(true))}
              className="hidden md:flex items-center gap-2.5 w-60 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/70 text-slate-500 rounded-lg text-xs border border-slate-200/80 transition"
            >
              <FiSearch size={13} />
              <span className="flex-1 text-left">Quick search...</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-slate-200 rounded text-slate-500">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => dispatch(setCommandPaletteOpen(true))}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open command palette"
            >
              <FiSearch size={17} />
            </button>

            <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200/60">
              <button
                type="button"
                onClick={() => handleRoleSwitch('admin')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md transition ${
                  portalName.toLowerCase().includes('admin')
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('seller')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md transition ${
                  portalName.toLowerCase().includes('seller')
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Seller
              </button>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition"
                aria-label="Operational alerts"
              >
                <FiBell size={18} />
                {alertCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-rose-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums">
                    {alertCount > 9 ? '9+' : alertCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-xl border border-slate-200 z-40 overflow-hidden animate-slide-up">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Operational Alerts</span>
                      <span className="text-[10px] font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full tabular-nums">
                        {alertCount} active
                      </span>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
                      {pendingOrders.slice(0, 3).map((ord) => (
                        <button
                          key={ord.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false)
                            navigate('/admin?tab=orders')
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-start gap-2.5"
                        >
                          <FiClock size={14} className="text-amber-500 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">{ord.id} awaiting dispatch</p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {ord.shippingAddress?.fullName} · {ord.shippingAddress?.city}
                            </p>
                          </div>
                        </button>
                      ))}
                      {lowStockItems.slice(0, 4).map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false)
                            navigate('/admin?tab=products')
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-start gap-2.5"
                        >
                          <FiAlertTriangle size={14} className="text-rose-500 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">
                              {prod.stock === 0 ? 'Stockout' : 'Low Stock'}: {prod.title}
                            </p>
                            <p className="text-[11px] text-slate-500 font-mono">
                              {prod.sku} · {prod.stock} units remaining
                            </p>
                          </div>
                        </button>
                      ))}
                      {alertCount === 0 && (
                        <div className="py-8 text-center text-slate-400">
                          <FiShield size={24} className="mx-auto mb-2 text-emerald-400" />
                          All systems healthy — no alerts.
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Title Banner */}
        <div className="px-4 sm:px-6 pt-5 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              {pageTitle}
            </h1>
            {pageDescription && (
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{pageDescription}</p>
            )}
          </div>
          {headerActions && <div className="flex items-center gap-2 flex-wrap">{headerActions}</div>}
        </div>

        {/* Workspace Body */}
        <main className="flex-1 px-4 sm:px-6 pb-10">{children}</main>
      </div>
    </div>
  )
}

export default ErpShell
