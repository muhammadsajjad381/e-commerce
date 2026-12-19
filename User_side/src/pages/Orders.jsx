import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  FiPackage,
  FiChevronDown,
  FiChevronUp,
  FiPrinter,
  FiRefreshCw,
  FiSearch,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
} from 'react-icons/fi'
import { cancelOrder } from '../store/orderSlice'
import { addToCart } from '../store/cartSlice'
import { addToast } from '../store/uiSlice'
import { StatusBadge } from '../components/erp/StatusBadge'
import InvoiceModal from '../components/erp/InvoiceModal'
import { ConfirmDialog } from '../components/erp/Modal'
import { ORDER_STEPS, paymentLabels } from '../config/orderStatus'
import { formatCurrency, formatDate } from '../utils/format'

const tabs = ['all', 'processing', 'shipped', 'delivered', 'cancelled']

function Orders() {
  const orders = useSelector((state) => state.orders.items)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState(orders[0]?.id || null)
  const [invoiceOrder, setInvoiceOrder] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)

  const summary = useMemo(() => {
    const active = orders.filter((o) => o.status === 'processing' || o.status === 'shipped').length
    const delivered = orders.filter((o) => o.status === 'delivered').length
    const spent = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)
    return { total: orders.length, active, delivered, spent }
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter((o) => {
      const okStatus = filter === 'all' || o.status === filter
      const okSearch =
        !q ||
        `${o.id} ${o.invoiceNumber || ''} ${o.trackingNumber || ''} ${o.shippingAddress?.fullName || ''}`
          .toLowerCase()
          .includes(q)
      return okStatus && okSearch
    })
  }, [orders, filter, query])

  const handleReorder = (order) => {
    order.items.forEach((item) => {
      dispatch(addToCart({ ...item, qty: item.qty || 1 }))
    })
    dispatch(addToast({ title: 'Items Added to Cart', message: `${order.items.length} SKU(s) reordered from ${order.id}.`, type: 'success' }))
    navigate('/cart')
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-12">
          <FiPackage size={38} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-700 font-semibold text-base mb-1">No orders placed yet</p>
          <p className="text-xs text-slate-500 mb-5">Start shopping to track shipments and download tax invoices here.</p>
          <Link to="/" className="inline-block bg-orange-600 text-white px-6 py-2.5 rounded-xl text-xs font-semibold hover:bg-orange-700">
            Explore Marketplace
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-5 sm:py-7">
      <div className="mb-5">
        <h1 className="text-lg sm:text-2xl font-bold text-slate-900">Orders & Shipment Tracking</h1>
        <p className="text-xs text-slate-500">Live fulfillment milestones, tracking numbers, and printable commercial invoices</p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Total Orders', val: summary.total, icon: FiPackage, cls: 'text-slate-700 bg-slate-100' },
          { label: 'Active Shipments', val: summary.active, icon: FiClock, cls: 'text-amber-700 bg-amber-50' },
          { label: 'Delivered', val: summary.delivered, icon: FiCheckCircle, cls: 'text-emerald-700 bg-emerald-50' },
          { label: 'Order Volume', val: formatCurrency(summary.spent), icon: FiDollarSign, cls: 'text-orange-700 bg-orange-50' },
        ].map((k) => {
          const Icon = k.icon
          return (
            <div key={k.label} className="bg-white border border-slate-200/80 rounded-xl p-3.5 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${k.cls}`}>
                <Icon size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500">{k.label}</p>
                <p className="text-sm sm:text-base font-extrabold text-slate-900 tabular-nums truncate">{k.val}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition ${
                filter === tab
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <FiSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, invoice, tracking..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl text-center py-12 text-xs text-slate-500">
          No orders match your current filter.
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {filteredOrders.map((order) => {
            const isOpen = expandedId === order.id
            const stepIndex =
              order.status === 'processing' ? 0 : order.status === 'shipped' ? 1 : order.status === 'delivered' ? 2 : -1

            return (
              <div key={order.id} className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                {/* Header */}
                <div className="flex items-center justify-between gap-3 flex-wrap px-4 py-3.5 border-b border-slate-100 bg-slate-50/40">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono text-xs sm:text-sm font-bold text-slate-900">{order.id}</span>
                    <span className="text-[11px] text-slate-400">{formatDate(order.date)}</span>
                    {order.trackingNumber && (
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                        {order.trackingNumber}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge value={order.paymentStatus} size="xs" />
                    <StatusBadge value={order.status} size="xs" />
                  </div>
                </div>

                {/* Middle Row */}
                <div className="flex items-center justify-between gap-4 p-4 flex-wrap">
                  <div className="flex items-center gap-2 overflow-hidden">
                    {order.items.slice(0, 4).map((item, idx) => (
                      <img
                        key={item.id || idx}
                        src={item.image}
                        alt={item.title}
                        className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-lg border border-slate-200 shrink-0"
                      />
                    ))}
                    {order.items.length > 4 && (
                      <span className="text-xs font-semibold text-slate-500 pl-1">+{order.items.length - 4}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 ml-auto">
                    <div className="text-right tabular-nums">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Total</p>
                      <p className="text-base font-extrabold text-slate-900">{formatCurrency(order.total)}</p>
                    </div>
                  </div>
                </div>

                {/* Action Strip */}
                <div className="flex items-center justify-between gap-2 flex-wrap px-4 pb-3.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : order.id)}
                    className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-orange-600"
                  >
                    {isOpen ? 'Hide Timeline & Details' : 'View Timeline & Details'}
                    {isOpen ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                  </button>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(order)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition"
                    >
                      <FiPrinter size={12} /> Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition"
                    >
                      <FiRefreshCw size={12} /> Reorder
                    </button>
                    {order.status === 'processing' && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(order)}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 font-medium hover:bg-rose-50 transition"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/70 p-4 sm:p-5 text-xs">
                    {/* Fulfillment Stepper */}
                    {order.status !== 'cancelled' && (
                      <div className="mb-5 grid grid-cols-3 gap-2">
                        {ORDER_STEPS.map((st, idx) => {
                          const completed = idx <= stepIndex
                          return (
                            <div key={st.key} className="relative">
                              <div className={`h-1.5 rounded-full mb-2 ${completed ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                              <p className={`font-semibold text-[11px] ${completed ? 'text-slate-900' : 'text-slate-400'}`}>
                                {st.label}
                              </p>
                              <p className="text-[10px] text-slate-400 hidden sm:block">{st.desc}</p>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
                        <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Shipping Address</p>
                        <p className="font-bold text-slate-900">{order.shippingAddress?.fullName}</p>
                        <p className="text-slate-600 mt-0.5">{order.shippingAddress?.address}, {order.shippingAddress?.city}</p>
                        <p className="text-slate-500 mt-0.5">{order.shippingAddress?.phone}</p>
                      </div>
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
                        <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Payment & Invoice</p>
                        <p className="font-semibold text-slate-900">{paymentLabels[order.paymentMethod] || order.paymentMethod}</p>
                        <p className="text-slate-500 mt-0.5 font-mono text-[11px]">Invoice: {order.invoiceNumber}</p>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
                      {order.items.map((item, idx) => (
                        <div key={item.id || idx} className="flex items-center gap-3 px-3.5 py-2.5 border-b border-slate-100 last:border-0">
                          <img src={item.image} alt={item.title} className="w-10 h-10 object-cover rounded-lg border border-slate-200 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 truncate">{item.title}</p>
                            {item.sku && <p className="font-mono text-[10px] text-slate-400">{item.sku}</p>}
                          </div>
                          <span className="text-slate-500 tabular-nums">×{item.qty}</span>
                          <span className="font-semibold text-slate-900 tabular-nums">{formatCurrency(item.price * item.qty)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <InvoiceModal order={invoiceOrder} open={Boolean(invoiceOrder)} onClose={() => setInvoiceOrder(null)} />
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Order?"
        message={`Are you sure you want to cancel ${cancelTarget?.id}? Any paid balance will be marked refunded.`}
        confirmLabel="Cancel Order"
        onConfirm={() => {
          dispatch(cancelOrder(cancelTarget.id))
          dispatch(addToast({ title: 'Order Cancelled', message: `${cancelTarget.id} cancelled.`, type: 'warning' }))
        }}
      />
    </div>
  )
}

export default Orders
