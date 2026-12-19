export const statusFlow = {
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
}

export const statusStyles = {
  processing: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  shipped: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20',
  delivered: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  cancelled: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
}

export const paymentLabels = {
  cod: 'Cash on Delivery',
  jazzcash: 'JazzCash Wallet',
  easypaisa: 'Easypaisa Wallet',
  card: 'Debit / Credit Card',
}

export const paymentStatusStyles = {
  paid: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  pending: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  unpaid: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20',
  failed: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
  refunded: 'bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-600/20',
}

export const ORDER_STEPS = [
  { key: 'processing', label: 'Order Placed & Processing', desc: 'Warehouse picking & QC' },
  { key: 'shipped', label: 'Dispatched & In Transit', desc: 'Handed over to courier' },
  { key: 'delivered', label: 'Delivered', desc: 'Received by customer' },
]

export const SHIPPING_FEE = 150
export const FREE_SHIPPING_FROM = 2000
export const PLATFORM_COMMISSION_RATE = 0.1
export const DEFAULT_TAX_RATE = 0.0
