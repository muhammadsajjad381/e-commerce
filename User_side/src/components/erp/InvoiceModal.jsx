import { FiPrinter } from 'react-icons/fi'
import { useSelector } from 'react-redux'
import { Modal } from './Modal'
import { StatusBadge } from './StatusBadge'
import { paymentLabels } from '../../config/orderStatus'
import { formatCurrency, formatDate } from '../../utils/format'

function InvoiceModal({ order, open, onClose }) {
  const settings = useSelector((state) => state.settings)
  if (!order) return null

  const invoiceNo = order.invoiceNumber || `INV-${String(order.id).slice(-6)}`

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={`Commercial Invoice — ${invoiceNo}`}
      subtitle={`Order Reference: ${order.id}`}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-orange-600 transition"
          >
            <FiPrinter size={14} />
            Print / Save PDF
          </button>
        </>
      }
    >
      <div id="printable-invoice" className="bg-white rounded-lg text-slate-800">
        {/* Letterhead */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-orange-600 text-white font-extrabold flex items-center justify-center text-sm">
                M
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                Market<span className="text-orange-600">Hub</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5">{settings.hqAddress}</p>
            <p className="text-xs text-slate-500">
              {settings.supportPhone} · {settings.supportEmail}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
              Tax Invoice
            </p>
            <p className="font-mono text-sm font-bold text-slate-900 mt-0.5">{invoiceNo}</p>
            <p className="text-xs text-slate-500 mt-1">Issued: {formatDate(order.date)}</p>
            <div className="mt-2 flex sm:justify-end gap-1.5">
              <StatusBadge value={order.status} size="xs" />
              <StatusBadge value={order.paymentStatus} size="xs" />
            </div>
          </div>
        </div>

        {/* Parties */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-slate-100 text-xs">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Bill & Ship To
            </p>
            <p className="font-semibold text-slate-900 text-sm">{order.shippingAddress?.fullName}</p>
            <p className="text-slate-600 mt-0.5">{order.shippingAddress?.address}</p>
            <p className="text-slate-600">{order.shippingAddress?.city}, Pakistan</p>
            <p className="text-slate-500 mt-0.5 tabular-nums">{order.shippingAddress?.phone}</p>
          </div>

          <div className="sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Payment & Dispatch
            </p>
            <p className="font-medium text-slate-800">{paymentLabels[order.paymentMethod] || order.paymentMethod}</p>
            <p className="text-slate-500 mt-0.5 font-mono text-[11px]">
              Ref: {order.id}
            </p>
            {order.trackingNumber && (
              <p className="text-slate-500 mt-0.5 font-mono text-[11px]">
                Tracking: {order.trackingNumber}
              </p>
            )}
          </div>
        </div>

        {/* Line Items */}
        <div className="py-5 overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-3 font-semibold">Item / SKU</th>
                <th className="py-2 px-2 text-center font-semibold">Qty</th>
                <th className="py-2 px-2 text-right font-semibold">Unit Price</th>
                <th className="py-2 pl-2 text-right font-semibold">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td className="py-3 pr-3">
                    <p className="font-medium text-slate-900">{item.title}</p>
                    {item.sku && <p className="font-mono text-[10px] text-slate-400 mt-0.5">{item.sku}</p>}
                  </td>
                  <td className="py-3 px-2 text-center tabular-nums text-slate-700">{item.qty}</td>
                  <td className="py-3 px-2 text-right tabular-nums text-slate-700">
                    {formatCurrency(item.price)}
                  </td>
                  <td className="py-3 pl-2 text-right font-semibold tabular-nums text-slate-900">
                    {formatCurrency(item.price * item.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row justify-between gap-4">
          <div className="text-[11px] text-slate-500 max-w-xs">
            <p className="font-semibold text-slate-700 mb-1">Terms & Notes</p>
            <p>
              This is a computer-generated commercial invoice issued by MarketHub ERP.
              Returns are eligible within 7 days of delivery in original packaging.
            </p>
          </div>

          <div className="w-full sm:w-64 text-xs flex flex-col gap-1.5 tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount {order.promoCode ? `(${order.promoCode})` : ''}</span>
                <span>− {formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>{order.shipping === 0 ? 'Free' : formatCurrency(order.shipping)}</span>
            </div>
            {order.tax > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Tax</span>
                <span>{formatCurrency(order.tax)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-slate-900 border-t border-slate-200 pt-2 mt-1">
              <span>Grand Total</span>
              <span className="text-orange-600">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export default InvoiceModal
