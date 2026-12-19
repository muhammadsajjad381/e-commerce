import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiBox,
  FiTrendingUp,
  FiDollarSign,
  FiAlertTriangle,
  FiGrid,
  FiPackage,
  FiSliders,
  FiPrinter,
  FiBarChart2,
} from 'react-icons/fi'
import ErpShell from '../../components/erp/ErpShell'
import KpiCard from '../../components/erp/KpiCard'
import DataTable from '../../components/erp/DataTable'
import { StatusBadge, StockBadge } from '../../components/erp/StatusBadge'
import StockAdjustModal from '../../components/erp/StockAdjustModal'
import OrderDetailDrawer from '../../components/erp/OrderDetailDrawer'
import InvoiceModal from '../../components/erp/InvoiceModal'
import { ConfirmDialog } from '../../components/erp/Modal'
import { HorizontalBarList, RevenueAreaChart } from '../../components/erp/Charts'
import { deleteProduct } from '../../store/productSlice'
import { logActivity } from '../../store/auditSlice'
import { addToast } from '../../store/uiSlice'
import { CURRENT_SELLER } from '../../config/seller'
import { calculateMarginPercent, formatCompactCurrency, formatCurrency, formatDate } from '../../utils/format'

function SellerDashboard() {
  const dispatch = useDispatch()
  const allProducts = useSelector((state) => state.products.items)
  const orders = useSelector((state) => state.orders.items)
  const settings = useSelector((state) => state.settings)
  const user = useSelector((state) => state.auth.user)

  const [activeTab, setActiveTab] = useState('overview')
  const [adjustTarget, setAdjustTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const [invoiceOrder, setInvoiceOrder] = useState(null)

  const commissionRate = settings.commissionRate ?? 0.1
  const myProducts = useMemo(() => allProducts.filter((p) => p.seller === CURRENT_SELLER), [allProducts])
  const myIds = useMemo(() => new Set(myProducts.map((p) => p.id)), [myProducts])

  const myOrders = useMemo(
    () => orders.filter((o) => o.items.some((it) => myIds.has(it.id) || it.seller === CURRENT_SELLER)),
    [orders, myIds]
  )

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null

  const analytics = useMemo(() => {
    let unitsSold = 0
    let revenue = 0
    const skuSales = {}
    const byDate = {}

    myOrders
      .filter((o) => o.status !== 'cancelled')
      .forEach((o) => {
        const key = new Date(o.date).toISOString().slice(0, 10)
        o.items.forEach((it) => {
          if (myIds.has(it.id) || it.seller === CURRENT_SELLER) {
            const lineVal = it.price * it.qty
            unitsSold += it.qty
            revenue += lineVal
            skuSales[it.title] = (skuSales[it.title] || 0) + lineVal
            if (!byDate[key]) byDate[key] = { date: key, value: 0, orders: 0 }
            byDate[key].value += lineVal
            byDate[key].orders += 1
          }
        })
      })

    const commission = Math.round(revenue * commissionRate)
    const netPayout = revenue - commission
    const lowStock = myProducts.filter((p) => p.stock <= (p.reorderPoint || 5))

    const salesTrend = Object.values(byDate)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        label: new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        fullLabel: formatDate(d.date),
        value: d.value,
        orders: d.orders,
      }))

    const topSkus = Object.entries(skuSales)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5)

    return { unitsSold, revenue, commission, netPayout, lowStock, salesTrend, topSkus }
  }, [myOrders, myProducts, myIds, commissionRate])

  const navGroups = [
    {
      label: 'Seller Portal',
      items: [
        { id: 'overview', label: 'Store Overview', icon: FiGrid },
        { id: 'inventory', label: 'My Inventory', icon: FiBox, badge: analytics.lowStock.length },
        { id: 'orders', label: 'Store Orders', icon: FiPackage, badge: myOrders.filter((o) => o.status === 'processing').length },
        { id: 'analytics', label: 'Analytics & Payouts', icon: FiBarChart2 },
      ],
    },
    {
      label: 'Catalog Actions',
      items: [{ id: 'new-product', label: 'Add New SKU', icon: FiPlus, to: '/seller/products/new' }],
    },
  ]

  const productColumns = [
    {
      key: 'title',
      label: 'Product / SKU',
      sortable: true,
      render: (p) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <img src={p.image} alt={p.title} className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 truncate max-w-[220px]">{p.title}</p>
            <p className="font-mono text-[10px] text-slate-400">
              {p.sku} · <span className="font-sans capitalize">{p.condition}</span>
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Price / Margin',
      align: 'right',
      sortable: true,
      render: (p) => (
        <div className="tabular-nums">
          <p className="font-bold text-slate-900">{formatCurrency(p.price)}</p>
          <p className="text-[10px] text-emerald-700 font-medium">{calculateMarginPercent(p.price, p.costPrice)}% margin</p>
        </div>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      sortable: true,
      render: (p) => <StockBadge stock={p.stock} reorderPoint={p.reorderPoint} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (p) => <StatusBadge value={p.status || 'active'} size="xs" />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (p) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setAdjustTarget(p)}
            title="Adjust Stock"
            className="p-1.5 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50"
          >
            <FiSliders size={14} />
          </button>
          <Link to={`/product/${p.id}`} title="View" className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100">
            <FiEye size={14} />
          </Link>
          <Link to={`/seller/products/${p.id}/edit`} title="Edit" className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-sky-50">
            <FiEdit2 size={14} />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(p)}
            title="Delete"
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
          >
            <FiTrash2 size={14} />
          </button>
        </div>
      ),
    },
  ]

  const orderColumns = [
    {
      key: 'id',
      label: 'Order / Invoice',
      sortable: true,
      render: (o) => (
        <div>
          <p className="font-mono font-bold text-slate-900">{o.id}</p>
          <p className="font-mono text-[10px] text-slate-400">{o.invoiceNumber}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Buyer',
      render: (o) => (
        <div>
          <p className="font-medium text-slate-900">{o.shippingAddress?.fullName}</p>
          <p className="text-[11px] text-slate-400">{o.shippingAddress?.city}</p>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      sortable: true,
      sortValue: (o) => new Date(o.date).getTime(),
      render: (o) => <span className="text-slate-600 tabular-nums">{formatDate(o.date)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (o) => <StatusBadge value={o.status} size="xs" />,
    },
    {
      key: 'total',
      label: 'Order Total',
      align: 'right',
      sortable: true,
      render: (o) => <span className="font-bold text-slate-900 tabular-nums">{formatCurrency(o.total)}</span>,
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (o) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setSelectedOrderId(o.id)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50"
            title="Manage Order"
          >
            <FiEye size={14} />
          </button>
          <button
            type="button"
            onClick={() => setInvoiceOrder(o)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            title="Invoice"
          >
            <FiPrinter size={14} />
          </button>
        </div>
      ),
    },
  ]

  const titles = {
    overview: { t: 'Seller Store Overview', d: `Live ERP metrics for vendor store: ${CURRENT_SELLER}` },
    inventory: { t: 'My SKU Inventory', d: 'Manage pricing, margins, stock levels, and storefront availability' },
    orders: { t: 'Incoming Store Orders', d: 'Process buyer shipments containing your store SKUs' },
    analytics: { t: 'Sales Analytics & Payouts', d: 'Revenue velocity, top-performing SKUs, and net vendor earnings' },
  }

  return (
    <ErpShell
      portalName="Seller ERP"
      portalSubtitle={CURRENT_SELLER}
      navGroups={navGroups}
      activeId={activeTab}
      onSelectNav={setActiveTab}
      pageTitle={titles[activeTab].t}
      pageDescription={titles[activeTab].d}
      headerActions={
        <Link
          to="/seller/products/new"
          className="inline-flex items-center gap-1.5 bg-orange-600 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-orange-700 transition shadow-sm"
        >
          <FiPlus size={14} /> Add Product SKU
        </Link>
      }
    >
      {(activeTab === 'overview' || activeTab === 'analytics') && (
        <div className="flex flex-col gap-5 mb-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              label="Store Gross Sales"
              value={formatCurrency(analytics.revenue)}
              delta="+18.4%"
              subtext={`${analytics.unitsSold} units shipped`}
              icon={FiDollarSign}
              accent="orange"
              sparkData={[8, 12, 10, 16, 19, 24, 29]}
            />
            <KpiCard
              label="Estimated Net Payout"
              value={formatCurrency(analytics.netPayout)}
              subtext={`After ${Math.round(commissionRate * 100)}% platform fee`}
              icon={FiTrendingUp}
              accent="emerald"
              sparkData={[6, 9, 8, 14, 17, 21, 26]}
            />
            <KpiCard
              label="Active Listed SKUs"
              value={myProducts.length}
              subtext={`${myOrders.length} orders received`}
              icon={FiBox}
              accent="sky"
              onClick={() => setActiveTab('inventory')}
            />
            <KpiCard
              label="Low / Stockout SKUs"
              value={analytics.lowStock.length}
              delta={analytics.lowStock.length > 0 ? 'Restock soon' : 'All stocked'}
              deltaPositive={analytics.lowStock.length === 0}
              icon={FiAlertTriangle}
              accent="rose"
              onClick={() => setActiveTab('inventory')}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <h2 className="text-sm font-bold text-slate-900 mb-1">Store Revenue Trend</h2>
              <p className="text-xs text-slate-500 mb-4">Daily order value attributed to {CURRENT_SELLER}</p>
              <RevenueAreaChart data={analytics.salesTrend} />
            </div>
            <div className="xl:col-span-5 bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <h2 className="text-sm font-bold text-slate-900 mb-1">Top Performing SKUs</h2>
              <p className="text-xs text-slate-500 mb-4">Ranked by cumulative store revenue</p>
              {analytics.topSkus.length > 0 ? (
                <HorizontalBarList items={analytics.topSkus} valueFormatter={(v) => formatCompactCurrency(v)} />
              ) : (
                <p className="text-xs text-slate-400 py-10 text-center">No sales data yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {(activeTab === 'overview' || activeTab === 'inventory') && (
        <DataTable
          data={myProducts}
          columns={productColumns}
          searchPlaceholder="Search my SKUs, titles, bins..."
          searchKeys={['title', 'sku', 'category', 'warehouseBin']}
          exportFileName="my-store-inventory"
          exportColumns={[
            { header: 'SKU', key: 'sku' },
            { header: 'Title', key: 'title' },
            { header: 'Price', key: 'price' },
            { header: 'Cost Price', key: 'costPrice' },
            { header: 'Stock', key: 'stock' },
            { header: 'Status', key: 'status' },
          ]}
          onExportSuccess={(n) => dispatch(addToast({ title: 'Store Inventory Exported', message: `${n} SKUs saved.`, type: 'info' }))}
        />
      )}

      {activeTab === 'orders' && (
        <DataTable
          data={myOrders}
          columns={orderColumns}
          onRowClick={(o) => setSelectedOrderId(o.id)}
          searchPlaceholder="Search order ID, buyer name, city..."
          searchKeys={['id', 'invoiceNumber', (o) => o.shippingAddress?.fullName, (o) => o.shippingAddress?.city]}
          defaultSort={{ key: 'date', dir: 'desc' }}
          exportFileName="my-store-orders"
          exportColumns={[
            { header: 'Order ID', key: 'id' },
            { header: 'Buyer', accessor: (o) => o.shippingAddress?.fullName },
            { header: 'Date', accessor: (o) => formatDate(o.date) },
            { header: 'Status', key: 'status' },
            { header: 'Total', key: 'total' },
          ]}
        />
      )}

      <StockAdjustModal product={adjustTarget} open={Boolean(adjustTarget)} onClose={() => setAdjustTarget(null)} />
      <OrderDetailDrawer
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        onOpenInvoice={(o) => setInvoiceOrder(o)}
      />
      <InvoiceModal order={invoiceOrder} open={Boolean(invoiceOrder)} onClose={() => setInvoiceOrder(null)} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Product SKU?"
        message={`Permanently delete "${deleteTarget?.title}" (${deleteTarget?.sku})? This action cannot be undone.`}
        confirmLabel="Delete SKU"
        onConfirm={() => {
          dispatch(deleteProduct(deleteTarget.id))
          dispatch(
            logActivity({
              actor: user?.name || CURRENT_SELLER,
              role: 'seller',
              module: 'Inventory',
              action: 'Seller SKU Deleted',
              details: `${deleteTarget.sku} (${deleteTarget.title}) removed by vendor`,
              severity: 'warning',
            })
          )
          dispatch(addToast({ title: 'SKU Deleted', message: deleteTarget.title, type: 'warning' }))
        }}
      />
    </ErpShell>
  )
}

export default SellerDashboard
