import { useMemo } from 'react'
import { useSelector } from 'react-redux'
import {
  FiDollarSign,
  FiPackage,
  FiClock,
  FiShoppingBag,
  FiAlertTriangle,
  FiUsers,
  FiArrowRight,
  FiTrendingUp,
} from 'react-icons/fi'
import KpiCard from '../../components/erp/KpiCard'
import { RevenueAreaChart, DonutChart, HorizontalBarList } from '../../components/erp/Charts'
import { StatusBadge, StockBadge } from '../../components/erp/StatusBadge'
import { formatCompactCurrency, formatCurrency, formatDate, formatRelativeTime } from '../../utils/format'

function AdminOverview({ onNavigateTab }) {
  const orders = useSelector((state) => state.orders.items)
  const products = useSelector((state) => state.products.items)
  const auditLogs = useSelector((state) => state.audit.logs)
  const settings = useSelector((state) => state.settings)

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled')
    const revenue = validOrders.reduce((s, o) => s + o.total, 0)
    const aov = validOrders.length > 0 ? Math.round(revenue / validOrders.length) : 0
    const pendingCount = orders.filter((o) => o.status === 'processing').length
    const sellerCount = new Set(products.map((p) => p.seller)).size
    const lowStockItems = products.filter((p) => p.stock <= (p.reorderPoint || settings.lowStockThreshold || 5))

    const productMap = new Map(products.map((p) => [p.id, p]))
    let estCogs = 0
    validOrders.forEach((o) => {
      o.items.forEach((it) => {
        const p = productMap.get(it.id)
        const cost = p?.costPrice ?? Math.round(it.price * 0.62)
        estCogs += cost * it.qty
      })
    })
    const grossProfit = Math.max(0, revenue - estCogs)
    const marginPct = revenue > 0 ? Math.round((grossProfit / revenue) * 100) : 0

    // Revenue series grouped by date
    const byDate = {}
    validOrders.forEach((o) => {
      const key = new Date(o.date).toISOString().slice(0, 10)
      if (!byDate[key]) byDate[key] = { date: key, value: 0, orders: 0 }
      byDate[key].value += o.total
      byDate[key].orders += 1
    })
    const revenueSeries = Object.values(byDate)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        label: new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        fullLabel: formatDate(d.date),
        value: d.value,
        orders: d.orders,
      }))

    // Category revenue breakdown
    const catRev = {}
    validOrders.forEach((o) => {
      o.items.forEach((it) => {
        const p = productMap.get(it.id)
        const cat = p?.category || 'other'
        catRev[cat] = (catRev[cat] || 0) + it.price * it.qty
      })
    })
    const categoryBars = Object.entries(catRev)
      .map(([cat, value]) => ({ label: cat.replace('-', ' ').toUpperCase(), value }))
      .sort((a, b) => b.value - a.value)

    // Order status segments
    const statusSegments = [
      { label: 'processing', value: orders.filter((o) => o.status === 'processing').length, color: '#f59e0b' },
      { label: 'shipped', value: orders.filter((o) => o.status === 'shipped').length, color: '#0ea5e9' },
      { label: 'delivered', value: orders.filter((o) => o.status === 'delivered').length, color: '#10b981' },
      { label: 'cancelled', value: orders.filter((o) => o.status === 'cancelled').length, color: '#f43f5e' },
    ]

    return {
      revenue,
      grossProfit,
      marginPct,
      aov,
      pendingCount,
      sellerCount,
      lowStockItems,
      revenueSeries,
      categoryBars,
      statusSegments,
    }
  }, [orders, products, settings.lowStockThreshold])

  return (
    <div className="flex flex-col gap-5">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <KpiCard
          label="Gross Revenue (GMV)"
          value={formatCurrency(metrics.revenue)}
          delta="+14.2%"
          subtext={`AOV ${formatCompactCurrency(metrics.aov)}`}
          icon={FiDollarSign}
          accent="orange"
          sparkData={[12, 18, 15, 24, 29, 26, 38]}
          onClick={() => onNavigateTab?.('finance')}
        />
        <KpiCard
          label="Estimated Gross Margin"
          value={formatCurrency(metrics.grossProfit)}
          delta={`${metrics.marginPct}% margin`}
          subtext="Revenue less SKU COGS"
          icon={FiTrendingUp}
          accent="emerald"
          sparkData={[8, 11, 13, 14, 18, 21, 24]}
          onClick={() => onNavigateTab?.('finance')}
        />
        <KpiCard
          label="Total Orders"
          value={orders.length}
          delta={`${metrics.pendingCount} pending`}
          deltaPositive={metrics.pendingCount <= 4}
          subtext="Across all channels"
          icon={FiPackage}
          accent="sky"
          sparkData={[4, 6, 5, 8, 9, 7, 11]}
          onClick={() => onNavigateTab?.('orders')}
        />
        <KpiCard
          label="Awaiting Dispatch"
          value={metrics.pendingCount}
          subtext="Orders in processing queue"
          icon={FiClock}
          accent="amber"
          onClick={() => onNavigateTab?.('orders')}
        />
        <KpiCard
          label="Low / Stockout Alerts"
          value={metrics.lowStockItems.length}
          delta={metrics.lowStockItems.length > 0 ? 'Action needed' : 'Healthy'}
          deltaPositive={metrics.lowStockItems.length === 0}
          subtext={`${products.length} total active SKUs`}
          icon={FiAlertTriangle}
          accent="rose"
          onClick={() => onNavigateTab?.('products')}
        />
        <KpiCard
          label="Verified Vendors"
          value={metrics.sellerCount}
          subtext="Active marketplace suppliers"
          icon={FiUsers}
          accent="indigo"
          onClick={() => onNavigateTab?.('sellers')}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Revenue Trend</h2>
              <p className="text-xs text-slate-500">Daily non-cancelled gross order volume</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 text-[11px] font-semibold tabular-nums">
              {metrics.revenueSeries.length} active days
            </span>
          </div>
          <RevenueAreaChart data={metrics.revenueSeries} />
        </div>

        <div className="xl:col-span-4 bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Order Status Mix</h2>
            <p className="text-xs text-slate-500 mb-5">Fulfillment lifecycle distribution</p>
          </div>
          <DonutChart segments={metrics.statusSegments} centerLabel="Orders" centerValue={orders.length} />
        </div>
      </div>

      {/* Bottom Operational Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Category Revenue */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">Revenue by Department</h2>
            <FiShoppingBag size={15} className="text-slate-400" />
          </div>
          {metrics.categoryBars.length > 0 ? (
            <HorizontalBarList items={metrics.categoryBars} valueFormatter={(v) => formatCompactCurrency(v)} />
          ) : (
            <p className="text-xs text-slate-400 py-8 text-center">No sales yet.</p>
          )}
        </div>

        {/* Low Stock Alert Queue */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">Replenishment Queue</h2>
            <button
              type="button"
              onClick={() => onNavigateTab?.('products')}
              className="text-[11px] font-semibold text-orange-600 hover:underline inline-flex items-center gap-1"
            >
              Manage <FiArrowRight size={11} />
            </button>
          </div>
          {metrics.lowStockItems.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">All SKUs are above reorder points.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {metrics.lowStockItems.slice(0, 5).map((p) => (
                <li key={p.id} className="py-2.5 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img src={p.image} alt={p.title} className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{p.title}</p>
                      <p className="text-[10px] font-mono text-slate-400">{p.sku}</p>
                    </div>
                  </div>
                  <StockBadge stock={p.stock} reorderPoint={p.reorderPoint} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Audit Feed */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">Live Audit Trail</h2>
            <button
              type="button"
              onClick={() => onNavigateTab?.('audit')}
              className="text-[11px] font-semibold text-orange-600 hover:underline inline-flex items-center gap-1"
            >
              View all <FiArrowRight size={11} />
            </button>
          </div>
          <ul className="divide-y divide-slate-100">
            {auditLogs.slice(0, 5).map((log) => (
              <li key={log.id} className="py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800 truncate">{log.action}</span>
                  <span className="text-[10px] text-slate-400 shrink-0">{formatRelativeTime(log.timestamp)}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{log.details}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent Orders Preview Table */}
      <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Latest Orders</h2>
          <button
            type="button"
            onClick={() => onNavigateTab?.('orders')}
            className="text-xs font-semibold text-orange-600 hover:underline inline-flex items-center gap-1"
          >
            Open Order Console <FiArrowRight size={12} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[620px]">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="px-5 py-2.5">Order ID</th>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Payment</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-5 py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono font-bold text-slate-900">{o.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{o.shippingAddress?.fullName}</p>
                    <p className="text-[11px] text-slate-400">{o.shippingAddress?.city}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-500 tabular-nums">{formatDate(o.date)}</td>
                  <td className="px-4 py-3"><StatusBadge value={o.paymentStatus} size="xs" /></td>
                  <td className="px-4 py-3"><StatusBadge value={o.status} size="xs" /></td>
                  <td className="px-5 py-3 text-right font-bold text-slate-900 tabular-nums">
                    {formatCurrency(o.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminOverview
