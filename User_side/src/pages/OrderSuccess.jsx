import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiCheckCircle, FiPrinter, FiPackage, FiArrowRight } from 'react-icons/fi'
import InvoiceModal from '../components/erp/InvoiceModal'
import { paymentLabels } from '../config/orderStatus'
import { formatCurrency } from '../utils/format'

function OrderSuccess() {
  const orders = useSelector((state) => state.orders.items)
  const order = orders[0]
  const [invoiceOpen, setInvoiceOpen] = useState(false)

  if (!order) return <Navigate to="/" replace />

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 sm:py-16">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-10 text-center shadow-sm">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <FiCheckCircle size={34} />
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-1">
          Order Confirmed & Queued
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mb-6">
          Thank you, <strong>{order.shippingAddress?.fullName}</strong>. Inventory has been reserved
          and your tax invoice is ready.
        </p>

        <div className="text-left bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 text-xs sm:text-sm flex flex-col gap-2.5 mb-6 tabular-nums">
          <div className="flex justify-between gap-3">
            <span className="text-slate-500">Order Reference</span>
            <span className="font-mono font-bold text-slate-900">{order.id}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-slate-500">Invoice Number</span>
            <span className="font-mono font-semibold text-slate-800">{order.invoiceNumber}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-slate-500">Payment</span>
            <span className="font-medium text-slate-900">{paymentLabels[order.paymentMethod] || order.paymentMethod}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-slate-500">Deliver To</span>
            <span className="font-medium text-slate-900 text-right">
              {order.shippingAddress?.address}, {order.shippingAddress?.city}
            </span>
          </div>
          <div className="flex justify-between gap-3 border-t border-slate-200 pt-3 mt-1">
            <span className="font-semibold text-slate-700">Grand Total</span>
            <span className="font-extrabold text-orange-600 text-base">{formatCurrency(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setInvoiceOpen(true)}
            className="inline-flex items-center gap-2 border border-slate-200 bg-white text-slate-800 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold hover:bg-slate-50 transition"
          >
            <FiPrinter size={15} />
            Print Invoice
          </button>
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold hover:bg-slate-800 transition"
          >
            <FiPackage size={15} />
            Track Order
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 bg-orange-600 text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold hover:bg-orange-700 transition"
          >
            Continue Shopping
            <FiArrowRight size={14} />
          </Link>
        </div>
      </div>

      <InvoiceModal order={order} open={invoiceOpen} onClose={() => setInvoiceOpen(false)} />
    </div>
  )
}

export default OrderSuccess
