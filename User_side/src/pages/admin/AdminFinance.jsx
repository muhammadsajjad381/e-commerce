import { useMemo, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { FiDollarSign, FiTrendingUp, FiClock, FiRotateCcw, FiPrinter } from 'react-icons/fi'
import KpiCard from '../../components/erp/KpiCard'
import DataTable from '../../components/erp/DataTable'
import { StatusBadge } from '../../components/erp/StatusBadge'
import InvoiceModal from '../../components/erp/InvoiceModal'
import { addToast } from '../../store/uiSlice'
import { formatCurrency, formatDate } from '../../utils/format'

function AdminFinance() {
  const orders = useSelector((state) => state.orders.items)
  const products = useSelector((state) => state.products.items)
  const settings = useSelector((state) => state.settings)
  const dispatch = useDispatch()
  const [invoiceOrder, setInvoiceOrder] = useState(null)

  const summary = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'cancelled')
    const grossGmv = valid.reduce((s, o) => s + (o.subtotal || o.total), 0)
    const discounts = valid.reduce((s, o) => s + (o.discount || 0), 0)
    const shipping = valid.reduce((s, o) => s + (o.shipping || 0), 0)
    const netSales = valid.reduce((s, o) => s + o.total, 0)
    const paidTotal = valid.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0)
    const receivables = valid.filter((o) => o.paymentStatus !== 'paid').reduce((s, o) => s + o.total, 0)
    const refunded = orders.filter((o) => o.paymentStatus === 'refunded' || o.status === 'cancelled').reduce((s, o) => s + o.total, 0)
    const platformFees = Math.round(netSales * (settings.commissionRate ?? 0.1))

    const pMap = new Map(products.map((p) => [p.id, p]))
    let estCogs = 0
    valid.forEach((o) => {
      o.items.forEach((it) => {
        const p = pMap.get(it.id)
        estCogs += (p?.costPrice ?? Math.round(it.price * 0.62)) * it.qty
      })
    })
    const grossProfit = Math.max(0, netSales - estCogs)
    return { grossGmv, discounts, shipping, netSales, paidTotal, receivables, refunded, platformFees, estCogs, grossProfit }
  }, [orders, products, settings.commissionRate])

  const columns = [
    {
      key: 'invoiceNumber',
      label: 'Invoice #',
      sortable: true,
      render: (o) => (
        <div>
          <p className="font-mono font-bold text-slate-900">{o.invoiceNumber}</p>
          <p className="font-mono text-[10px] text-slate-400">{o.id}</p>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Issued',
      sortable: true,
      sortValue: (o) => new Date(o.date).getTime(),
      render: (o) => <span className="text-slate-600 tabular-nums">{formatDate(o.date)}</span>,
    },
    {
      key: 'customer',
      label: 'Billed To',
      sortValue: (o) => o.shippingAddress?.fullName || '',
      sortable: true,
      render: (o) => <span className="font-medium text-slate-800">{o.shippingAddress?.fullName}</span>,
    },
    {
      key: 'paymentMethod',
      label: 'Method',
      render: (o) => <span className="uppercase text-[11px] font-semibold text-slate-600">{o.paymentMethod}</span>,
    },
    {
      key: 'discount',
      label: 'Discount',
      align: 'right',
      render: (o) => (
        <span className={`tabular-nums ${o.discount > 0 ? 'text-emerald-700 font-medium' : 'text-slate-300'}`}>
          {o.discount > 0 ? `− ${formatCurrency(o.discount)}` : '—'}
        </span>
      ),
    },
    {
      key: 'total',
      label: 'Amount',
      align: 'right',
      sortable: true,
      render: (o) => <span className="font-bold text-slate-900 tabular-nums">{formatCurrency(o.total)}</span>,
    },
    {
      key: 'paymentStatus',
      label: 'Ledger Status',
      sortable: true,
      render: (o) => <StatusBadge value={o.paymentStatus} size="xs" />,
    },
    {
      key: 'actions',
      label: 'Invoice',
      align: 'right',
      render: (o) => (
        <button
          type="button"
          onClick={() => setInvoiceOrder(o)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 text-slate-700 hover:bg-slate-900 hover:text-white transition"
        >
          <FiPrinter size={12} /> Open
        </button>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Net Collected Revenue"
          value={formatCurrency(summary.paidTotal)}
          subtext={`Of ${formatCurrency(summary.netSales)} net billed`}
          icon={FiDollarSign}
          accent="emerald"
        />
        <KpiCard
          label="Pending Receivables (COD)"
          value={formatCurrency(summary.receivables)}
          subtext="Awaiting courier settlement"
          icon={FiClock}
          accent="amber"
        />
        <KpiCard
          label="Platform Commission Est."
          value={formatCurrency(summary.platformFees)}
          subtext={`${Math.round((settings.commissionRate ?? 0.1) * 100)}% vendor fee rate`}
          icon={FiTrendingUp}
          accent="indigo"
        />
        <KpiCard
          label="Refunded / Cancelled"
          value={formatCurrency(summary.refunded)}
          subtext="Reversed order value"
          icon={FiRotateCcw}
          accent="rose"
        />
      </div>

      {/* P&L Breakdown Strip */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs tabular-nums">
        {[
          { label: 'Gross Subtotal', value: formatCurrency(summary.grossGmv), cls: 'text-slate-900' },
          { label: 'Promo Discounts', value: `− ${formatCurrency(summary.discounts)}`, cls: 'text-rose-600' },
          { label: 'Shipping Collected', value: formatCurrency(summary.shipping), cls: 'text-slate-900' },
          { label: 'Estimated COGS', value: `− ${formatCurrency(summary.estCogs)}`, cls: 'text-slate-600' },
          { label: 'Est. Gross Profit', value: formatCurrency(summary.grossProfit), cls: 'text-emerald-700' },
        ].map((item) => (
          <div key={item.label} className="sm:border-r last:border-r-0 border-slate-100 sm:pr-4">
            <p className="text-[11px] text-slate-400 font-medium">{item.label}</p>
            <p className={`text-base font-extrabold mt-1 ${item.cls}`}>{item.value}</p>
          </div>
        ))}
      </div>

      <DataTable
        data={orders}
        columns={columns}
        searchPlaceholder="Search invoice number, order ID, customer..."
        searchKeys={['invoiceNumber', 'id', (o) => o.shippingAddress?.fullName]}
        defaultSort={{ key: 'date', dir: 'desc' }}
        exportFileName="markethub-financial-ledger"
        exportColumns={[
          { header: 'Invoice #', key: 'invoiceNumber' },
          { header: 'Order ID', key: 'id' },
          { header: 'Date', accessor: (o) => formatDate(o.date) },
          { header: 'Customer', accessor: (o) => o.shippingAddress?.fullName },
          { header: 'Method', key: 'paymentMethod' },
          { header: 'Status', key: 'paymentStatus' },
          { header: 'Subtotal', key: 'subtotal' },
          { header: 'Discount', key: 'discount' },
          { header: 'Shipping', key: 'shipping' },
          { header: 'Total', key: 'total' },
        ]}
        onExportSuccess={(n) => dispatch(addToast({ title: 'Ledger Exported', message: `${n} invoices saved to CSV.`, type: 'info' }))}
      />

      <InvoiceModal order={invoiceOrder} open={Boolean(invoiceOrder)} onClose={() => setInvoiceOrder(null)} />
    </div>
  )
}

export default AdminFinance
