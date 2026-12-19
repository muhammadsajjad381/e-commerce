import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiEye, FiPrinter, FiTruck, FiCheckCircle, FiXCircle } from 'react-icons/fi'
import DataTable from '../../components/erp/DataTable'
import { StatusBadge } from '../../components/erp/StatusBadge'
import OrderDetailDrawer from '../../components/erp/OrderDetailDrawer'
import InvoiceModal from '../../components/erp/InvoiceModal'
import { bulkUpdateOrderStatus } from '../../store/orderSlice'
import { logActivity } from '../../store/auditSlice'
import { addToast } from '../../store/uiSlice'
import { formatCurrency, formatDate } from '../../utils/format'

function AdminOrders() {
  const orders = useSelector((state) => state.orders.items)
  const user = useSelector((state) => state.auth.user)
  const dispatch = useDispatch()

  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const [invoiceOrder, setInvoiceOrder] = useState(null)

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null

  const filtered = useMemo(
    () =>
      orders.filter((o) => {
        if (statusFilter !== 'all' && o.status !== statusFilter) return false
        if (paymentFilter !== 'all' && o.paymentStatus !== paymentFilter) return false
        return true
      }),
    [orders, statusFilter, paymentFilter]
  )

  const columns = [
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
      label: 'Customer',
      sortable: true,
      sortValue: (o) => o.shippingAddress?.fullName || '',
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
      render: (o) => <span className="text-slate-600 tabular-nums whitespace-nowrap">{formatDate(o.date)}</span>,
    },
    {
      key: 'items',
      label: 'Qty',
      align: 'center',
      sortable: true,
      sortValue: (o) => o.items.reduce((s, i) => s + i.qty, 0),
      render: (o) => (
        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold tabular-nums">
          {o.items.reduce((s, i) => s + i.qty, 0)} pcs
        </span>
      ),
    },
    {
      key: 'paymentStatus',
      label: 'Payment',
      sortable: true,
      render: (o) => (
        <div>
          <StatusBadge value={o.paymentStatus} size="xs" />
          <p className="text-[10px] uppercase text-slate-400 mt-0.5">{o.paymentMethod}</p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Fulfillment',
      sortable: true,
      render: (o) => <StatusBadge value={o.status} size="xs" />,
    },
    {
      key: 'total',
      label: 'Total',
      align: 'right',
      sortable: true,
      render: (o) => <span className="font-bold text-slate-900 tabular-nums">{formatCurrency(o.total)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (o) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            title="Inspect & Manage"
            onClick={() => setSelectedOrderId(o.id)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition"
          >
            <FiEye size={15} />
          </button>
          <button
            type="button"
            title="Print Invoice"
            onClick={() => setInvoiceOrder(o)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            <FiPrinter size={15} />
          </button>
        </div>
      ),
    },
  ]

  const handleBulkStatus = (ids, status, clear) => {
    dispatch(bulkUpdateOrderStatus({ ids, status, by: user?.name || 'Admin' }))
    dispatch(
      logActivity({
        actor: user?.name || 'Admin',
        role: user?.role || 'admin',
        module: 'Orders',
        action: `Bulk Status → ${status}`,
        details: `Applied "${status}" transition to ${ids.length} selected order(s)`,
        severity: status === 'cancelled' ? 'warning' : 'success',
      })
    )
    dispatch(addToast({ title: `Bulk Update Applied`, message: `Eligible orders marked as ${status}.`, type: 'success' }))
    clear()
  }

  return (
    <>
      <DataTable
        data={filtered}
        columns={columns}
        selectable
        onRowClick={(o) => setSelectedOrderId(o.id)}
        searchPlaceholder="Search order ID, invoice, customer, city..."
        searchKeys={[
          'id',
          'invoiceNumber',
          'trackingNumber',
          (o) => o.shippingAddress?.fullName,
          (o) => o.shippingAddress?.city,
        ]}
        defaultSort={{ key: 'date', dir: 'desc' }}
        exportFileName="markethub-orders"
        exportColumns={[
          { header: 'Order ID', key: 'id' },
          { header: 'Invoice', key: 'invoiceNumber' },
          { header: 'Date', accessor: (o) => formatDate(o.date) },
          { header: 'Customer', accessor: (o) => o.shippingAddress?.fullName },
          { header: 'City', accessor: (o) => o.shippingAddress?.city },
          { header: 'Payment Method', key: 'paymentMethod' },
          { header: 'Payment Status', key: 'paymentStatus' },
          { header: 'Status', key: 'status' },
          { header: 'Total (PKR)', key: 'total' },
        ]}
        onExportSuccess={(n) => dispatch(addToast({ title: 'Orders Exported', message: `${n} rows saved to CSV.`, type: 'info' }))}
        filters={
          <>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-orange-500"
            >
              <option value="all">All statuses</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-orange-500"
            >
              <option value="all">All payments</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="unpaid">Unpaid</option>
              <option value="refunded">Refunded</option>
            </select>
          </>
        }
        bulkActions={(ids, clear) => (
          <>
            <button
              type="button"
              onClick={() => handleBulkStatus(ids, 'shipped', clear)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold"
            >
              <FiTruck size={12} /> Ship Selected
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus(ids, 'delivered', clear)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
            >
              <FiCheckCircle size={12} /> Deliver Selected
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus(ids, 'cancelled', clear)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold"
            >
              <FiXCircle size={12} /> Cancel Selected
            </button>
          </>
        )}
      />

      <OrderDetailDrawer
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        onOpenInvoice={(ord) => setInvoiceOrder(ord)}
      />

      <InvoiceModal
        order={invoiceOrder}
        open={Boolean(invoiceOrder)}
        onClose={() => setInvoiceOrder(null)}
      />
    </>
  )
}

export default AdminOrders
