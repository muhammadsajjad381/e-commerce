import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiPrinter, FiTruck, FiCheckCircle, FiXCircle, FiMapPin, FiPhone, FiSave } from 'react-icons/fi'
import { SlideDrawer } from './Modal'
import { StatusBadge } from './StatusBadge'
import { updateOrderStatus, updateOrderPayment, updateOrderMeta } from '../../store/orderSlice'
import { logActivity } from '../../store/auditSlice'
import { addToast } from '../../store/uiSlice'
import { statusFlow, paymentLabels } from '../../config/orderStatus'
import { formatCurrency, formatDateTime } from '../../utils/format'

function OrderDetailDrawer({ order, open, onClose, onOpenInvoice, canEdit = true }) {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const [trackingDraft, setTrackingDraft] = useState({})
  const [notesDraft, setNotesDraft] = useState({})

  if (!order) return null

  const tracking = trackingDraft[order.id] ?? order.trackingNumber ?? ''
  const notes = notesDraft[order.id] ?? order.internalNotes ?? ''
  const setTracking = (val) => setTrackingDraft((prev) => ({ ...prev, [order.id]: val }))
  const setNotes = (val) => setNotesDraft((prev) => ({ ...prev, [order.id]: val }))

  const nextStatuses = statusFlow[order.status] || []

  const handleStatusChange = (status) => {
    dispatch(updateOrderStatus({ id: order.id, status, by: user?.name || 'Operations' }))
    dispatch(
      logActivity({
        actor: user?.name || 'Operations',
        role: user?.role || 'admin',
        module: 'Orders',
        action: `Order ${status}`,
        details: `${order.id} transitioned from ${order.status} → ${status}`,
        severity: status === 'cancelled' ? 'warning' : status === 'delivered' ? 'success' : 'info',
      })
    )
    dispatch(
      addToast({
        title: `Order Marked as ${status}`,
        message: `${order.id} updated successfully.`,
        type: status === 'cancelled' ? 'warning' : 'success',
      })
    )
  }

  const handlePaymentChange = (paymentStatus) => {
    dispatch(updateOrderPayment({ id: order.id, paymentStatus }))
    dispatch(
      logActivity({
        actor: user?.name || 'Finance',
        role: user?.role || 'admin',
        module: 'Finance',
        action: 'Payment Updated',
        details: `${order.id} payment status set to ${paymentStatus}`,
        severity: paymentStatus === 'paid' ? 'success' : 'info',
      })
    )
    dispatch(addToast({ title: 'Payment Status Updated', message: `${order.id} is now ${paymentStatus}.`, type: 'success' }))
  }

  const handleSaveMeta = () => {
    dispatch(updateOrderMeta({ id: order.id, trackingNumber: tracking.trim(), internalNotes: notes.trim() }))
    dispatch(addToast({ title: 'Dispatch Details Saved', message: `Tracking & notes updated for ${order.id}.`, type: 'success' }))
  }

  return (
    <SlideDrawer
      open={open}
      onClose={onClose}
      title={order.id}
      subtitle={`Invoice ${order.invoiceNumber || ''} · Placed ${formatDateTime(order.date)}`}
      footer={
        <>
          <button
            type="button"
            onClick={() => onOpenInvoice?.(order)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
          >
            <FiPrinter size={14} />
            View Invoice
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition"
          >
            Done
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5 text-xs">
        {/* Current Status & Quick Actions */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
            <div className="flex items-center gap-2">
              <StatusBadge value={order.status} />
              <StatusBadge value={order.paymentStatus} />
            </div>
            <span className="font-bold text-sm text-orange-600 tabular-nums">
              {formatCurrency(order.total)}
            </span>
          </div>

          {canEdit && nextStatuses.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200/80">
              {nextStatuses.includes('shipped') && (
                <button
                  type="button"
                  onClick={() => handleStatusChange('shipped')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-700 transition"
                >
                  <FiTruck size={13} />
                  Dispatch / Mark Shipped
                </button>
              )}
              {nextStatuses.includes('delivered') && (
                <button
                  type="button"
                  onClick={() => handleStatusChange('delivered')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition"
                >
                  <FiCheckCircle size={13} />
                  Confirm Delivered
                </button>
              )}
              {nextStatuses.includes('cancelled') && (
                <button
                  type="button"
                  onClick={() => handleStatusChange('cancelled')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-rose-600 border border-rose-200 font-semibold hover:bg-rose-50 transition"
                >
                  <FiXCircle size={13} />
                  Cancel Order
                </button>
              )}
            </div>
          )}
        </div>

        {/* Customer Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 border border-slate-200 rounded-xl">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-2">
              Customer & Shipping
            </p>
            <p className="font-semibold text-slate-900 text-sm">{order.shippingAddress?.fullName}</p>
            <p className="text-slate-600 flex items-center gap-1.5 mt-1">
              <FiPhone size={12} className="text-slate-400" />
              {order.shippingAddress?.phone}
            </p>
            <p className="text-slate-600 flex items-start gap-1.5 mt-1">
              <FiMapPin size={12} className="text-slate-400 mt-0.5 shrink-0" />
              <span>
                {order.shippingAddress?.address}, {order.shippingAddress?.city}
              </span>
            </p>
            {order.shippingAddress?.notes && (
              <p className="mt-2 px-2.5 py-1.5 bg-amber-50 text-amber-800 rounded-md text-[11px]">
                Customer note: {order.shippingAddress.notes}
              </p>
            )}
          </div>

          <div className="p-3.5 border border-slate-200 rounded-xl flex flex-col justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-2">
                Payment Details
              </p>
              <p className="font-semibold text-slate-900">
                {paymentLabels[order.paymentMethod] || order.paymentMethod}
              </p>
              {canEdit && (
                <select
                  value={order.paymentStatus}
                  onChange={(e) => handlePaymentChange(e.target.value)}
                  className="mt-2.5 w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-orange-500"
                >
                  <option value="pending">Pending</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
              )}
            </div>
            {order.promoCode && (
              <p className="mt-2 text-[11px] text-emerald-700 font-medium">
                Promo applied: <span className="font-mono font-bold">{order.promoCode}</span>
              </p>
            )}
          </div>
        </div>

        {/* Tracking & Internal Notes */}
        {canEdit && (
          <div className="p-3.5 border border-slate-200 rounded-xl flex flex-col gap-3">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
              Logistics & Internal Operations Notes
            </p>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Courier Tracking Number
              </label>
              <input
                type="text"
                value={tracking}
                onChange={(e) => setTracking(e.target.value)}
                placeholder="e.g. TCS-PK-8891204"
                className="w-full px-3 py-1.5 font-mono text-xs border border-slate-200 rounded-lg outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Internal Ops Note
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add dispatch or verification notes..."
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-orange-500"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveMeta}
              className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-orange-600 transition"
            >
              <FiSave size={12} />
              Save Dispatch Info
            </button>
          </div>
        )}

        {/* Line Items */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider font-semibold text-slate-500">
            Order Line Items ({order.items.length})
          </div>
          <ul className="divide-y divide-slate-100">
            {order.items.map((item, idx) => (
              <li key={item.id || idx} className="flex items-center gap-3 p-3">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 truncate">{item.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {item.sku && <span className="font-mono mr-2">{item.sku}</span>}
                    {item.seller || ''}
                  </p>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <p className="font-semibold text-slate-900">{formatCurrency(item.price * item.qty)}</p>
                  <p className="text-[11px] text-slate-400">
                    {item.qty} × {formatCurrency(item.price)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="px-3.5 py-3 bg-slate-50 border-t border-slate-200 flex flex-col gap-1 tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>− {formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>{order.shipping === 0 ? 'Free' : formatCurrency(order.shipping)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 text-sm pt-1.5 border-t border-slate-200">
              <span>Total</span>
              <span className="text-orange-600">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Status Audit Trail */}
        <div>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-3">
            Status History & Audit Trail
          </p>
          <ol className="relative border-l border-slate-200 ml-2 flex flex-col gap-3">
            {(order.statusHistory || []).map((entry, i) => (
              <li key={i} className="ml-4 relative">
                <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-orange-500 ring-4 ring-white" />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800 capitalize">{entry.status}</span>
                  <span className="text-[10px] text-slate-400 tabular-nums">{formatDateTime(entry.at)}</span>
                </div>
                <p className="text-[11px] text-slate-500">Updated by {entry.by || 'System'}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </SlideDrawer>
  )
}

export default OrderDetailDrawer
