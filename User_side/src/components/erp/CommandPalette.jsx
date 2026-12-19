import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiSearch,
  FiGrid,
  FiPackage,
  FiShoppingBag,
  FiUsers,
  FiDollarSign,
  FiActivity,
  FiSettings,
  FiPlus,
  FiShoppingCart,
  FiHeart,
  FiHome,
  FiCornerDownLeft,
  FiBox,
  FiLayers,
  FiUserCheck,
} from 'react-icons/fi'
import { setCommandPaletteOpen, addToast } from '../../store/uiSlice'
import { switchRole } from '../../store/authSlice'
import { formatCurrency } from '../../utils/format'

function CommandPalette() {
  const open = useSelector((state) => state.ui.commandPaletteOpen)
  const products = useSelector((state) => state.products.items)
  const orders = useSelector((state) => state.orders.items)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        dispatch(setCommandPaletteOpen(!open))
      }
      if (e.key === 'Escape' && open) {
        dispatch(setCommandPaletteOpen(false))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dispatch, open])

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 20)
      return () => clearTimeout(timer)
    }
  }, [open])

  const commands = useMemo(() => {
    const base = [
      // Navigation — ERP Admin
      { id: 'nav-admin', group: 'ERP Modules', label: 'Admin Executive Overview', hint: '/admin', icon: FiGrid, run: () => navigate('/admin') },
      { id: 'nav-admin-orders', group: 'ERP Modules', label: 'Admin Orders Management', hint: 'Orders', icon: FiPackage, run: () => navigate('/admin?tab=orders') },
      { id: 'nav-admin-products', group: 'ERP Modules', label: 'Admin Inventory & SKUs', hint: 'Inventory', icon: FiBox, run: () => navigate('/admin?tab=products') },
      { id: 'nav-admin-sellers', group: 'ERP Modules', label: 'Vendor & Seller Directory', hint: 'Vendors', icon: FiUsers, run: () => navigate('/admin?tab=sellers') },
      { id: 'nav-admin-customers', group: 'ERP Modules', label: 'Customers CRM', hint: 'CRM', icon: FiUserCheck, run: () => navigate('/admin?tab=customers') },
      { id: 'nav-admin-finance', group: 'ERP Modules', label: 'Finance & Invoice Ledger', hint: 'Finance', icon: FiDollarSign, run: () => navigate('/admin?tab=finance') },
      { id: 'nav-admin-audit', group: 'ERP Modules', label: 'Audit Trail & Activity Log', hint: 'Audit', icon: FiActivity, run: () => navigate('/admin?tab=audit') },
      { id: 'nav-admin-settings', group: 'ERP Modules', label: 'ERP System Settings', hint: 'Settings', icon: FiSettings, run: () => navigate('/admin?tab=settings') },

      // Navigation — Seller
      { id: 'nav-seller', group: 'Seller Portal', label: 'Seller Dashboard', hint: '/seller', icon: FiLayers, run: () => navigate('/seller/dashboard') },
      { id: 'nav-seller-new', group: 'Seller Portal', label: 'Create New Product / SKU', hint: 'Action', icon: FiPlus, run: () => navigate('/seller/products/new') },

      // Navigation — Storefront
      { id: 'nav-home', group: 'Storefront', label: 'Marketplace Storefront', hint: '/', icon: FiHome, run: () => navigate('/') },
      { id: 'nav-orders', group: 'Storefront', label: 'My Orders & Tracking', hint: '/orders', icon: FiPackage, run: () => navigate('/orders') },
      { id: 'nav-cart', group: 'Storefront', label: 'Shopping Cart', hint: '/cart', icon: FiShoppingCart, run: () => navigate('/cart') },
      { id: 'nav-wishlist', group: 'Storefront', label: 'Saved Wishlist', hint: '/wishlist', icon: FiHeart, run: () => navigate('/wishlist') },

      // Quick Role Switches
      {
        id: 'role-admin',
        group: 'Quick Actions',
        label: 'Switch Role → Admin Operations',
        hint: 'RBAC',
        icon: FiUserCheck,
        run: () => {
          dispatch(switchRole('admin'))
          dispatch(addToast({ title: 'Switched to Admin Role', message: 'Full ERP privileges active.', type: 'info' }))
        },
      },
      {
        id: 'role-seller',
        group: 'Quick Actions',
        label: 'Switch Role → Seller (My Store)',
        hint: 'RBAC',
        icon: FiShoppingBag,
        run: () => {
          dispatch(switchRole('seller'))
          dispatch(addToast({ title: 'Switched to Seller Role', message: 'Acting as My Store vendor.', type: 'info' }))
        },
      },
      {
        id: 'role-buyer',
        group: 'Quick Actions',
        label: 'Switch Role → Buyer Account',
        hint: 'RBAC',
        icon: FiUsers,
        run: () => {
          dispatch(switchRole('buyer'))
          dispatch(addToast({ title: 'Switched to Buyer Role', message: 'Viewing customer account.', type: 'info' }))
        },
      },
    ]

    const q = query.trim().toLowerCase()
    const matchedBase = q
      ? base.filter((c) => `${c.label} ${c.group} ${c.hint}`.toLowerCase().includes(q))
      : base.slice(0, 10)

    const matchedProducts = q
      ? products
          .filter((p) => `${p.title} ${p.sku || ''} ${p.seller}`.toLowerCase().includes(q))
          .slice(0, 4)
          .map((p) => ({
            id: `prod-${p.id}`,
            group: 'Products',
            label: p.title,
            hint: `${p.sku || ''} · ${formatCurrency(p.price)}`,
            icon: FiShoppingBag,
            run: () => navigate(`/product/${p.id}`),
          }))
      : []

    const matchedOrders = q
      ? orders
          .filter((o) => `${o.id} ${o.invoiceNumber || ''} ${o.shippingAddress?.fullName || ''}`.toLowerCase().includes(q))
          .slice(0, 4)
          .map((o) => ({
            id: `ord-${o.id}`,
            group: 'Orders',
            label: `${o.id} — ${o.shippingAddress?.fullName || ''}`,
            hint: `${o.status} · ${formatCurrency(o.total)}`,
            icon: FiPackage,
            run: () => navigate('/admin?tab=orders'),
          }))
      : []

    return [...matchedBase, ...matchedProducts, ...matchedOrders]
  }, [query, products, orders, navigate, dispatch])

  if (!open) return null

  const close = () => {
    setQuery('')
    setActiveIdx(0)
    dispatch(setCommandPaletteOpen(false))
  }

  const runCommand = (cmd) => {
    cmd.run()
    close()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((i) => Math.min(commands.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' && commands[activeIdx]) {
      e.preventDefault()
      runCommand(commands[activeIdx])
    }
  }

  // Group items preserving order
  const groups = []
  commands.forEach((cmd, idx) => {
    let grp = groups.find((g) => g.name === cmd.group)
    if (!grp) {
      grp = { name: cmd.group, items: [] }
      groups.push(grp)
    }
    grp.items.push({ ...cmd, flatIdx: idx })
  })

  return (
    <div className="fixed inset-0 z-[110] flex items-start justify-center pt-[10vh] px-4 animate-fade-in no-print">
      <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-[2px]" onClick={close} />
      <div className="relative z-10 w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-slide-up">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
          <FiSearch size={18} className="text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIdx(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder="Jump to module, SKU, order ID, or run an action..."
            className="w-full text-sm text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
          />
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-slate-100 border border-slate-200 rounded">
            ESC
          </kbd>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {commands.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            groups.map((grp) => (
              <div key={grp.name} className="mb-2 last:mb-0">
                <p className="px-2.5 py-1.5 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  {grp.name}
                </p>
                {grp.items.map((cmd) => {
                  const Icon = cmd.icon
                  const active = cmd.flatIdx === activeIdx
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(cmd.flatIdx)}
                      onClick={() => runCommand(cmd)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left transition ${
                        active ? 'bg-orange-50 text-orange-700' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon size={15} className={active ? 'text-orange-600' : 'text-slate-400'} />
                        <span className="text-xs sm:text-sm font-medium truncate">{cmd.label}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono text-slate-400">{cmd.hint}</span>
                        {active && <FiCornerDownLeft size={13} className="text-orange-500" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>Use ↑ ↓ arrows to navigate, Enter to open</span>
          <span className="font-mono">MarketHub ERP Cmd+K</span>
        </div>
      </div>
    </div>
  )
}

export default CommandPalette
