const badgeMap = {
  // Order statuses
  processing: { cls: 'bg-amber-50 text-amber-700 ring-amber-600/20', dot: 'bg-amber-500', label: 'Processing' },
  shipped: { cls: 'bg-sky-50 text-sky-700 ring-sky-600/20', dot: 'bg-sky-500', label: 'Shipped' },
  delivered: { cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500', label: 'Delivered' },
  cancelled: { cls: 'bg-rose-50 text-rose-700 ring-rose-600/20', dot: 'bg-rose-500', label: 'Cancelled' },

  // Payment statuses
  paid: { cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500', label: 'Paid' },
  pending: { cls: 'bg-amber-50 text-amber-700 ring-amber-600/20', dot: 'bg-amber-500', label: 'Pending' },
  unpaid: { cls: 'bg-slate-100 text-slate-600 ring-slate-500/20', dot: 'bg-slate-400', label: 'Unpaid' },
  failed: { cls: 'bg-rose-50 text-rose-700 ring-rose-600/20', dot: 'bg-rose-500', label: 'Failed' },
  refunded: { cls: 'bg-purple-50 text-purple-700 ring-purple-600/20', dot: 'bg-purple-500', label: 'Refunded' },

  // Product lifecycle
  active: { cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500', label: 'Active' },
  draft: { cls: 'bg-slate-100 text-slate-600 ring-slate-500/20', dot: 'bg-slate-400', label: 'Draft' },
  archived: { cls: 'bg-zinc-100 text-zinc-600 ring-zinc-500/20', dot: 'bg-zinc-400', label: 'Archived' },

  // Audit severities
  info: { cls: 'bg-sky-50 text-sky-700 ring-sky-600/20', dot: 'bg-sky-500', label: 'Info' },
  success: { cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500', label: 'Success' },
  warning: { cls: 'bg-amber-50 text-amber-700 ring-amber-600/20', dot: 'bg-amber-500', label: 'Warning' },
  danger: { cls: 'bg-rose-50 text-rose-700 ring-rose-600/20', dot: 'bg-rose-500', label: 'Critical' },

  // Customer tiers
  vip: { cls: 'bg-orange-50 text-orange-700 ring-orange-600/25', dot: 'bg-orange-500', label: 'VIP' },
  regular: { cls: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20', dot: 'bg-indigo-500', label: 'Regular' },
  new: { cls: 'bg-slate-100 text-slate-600 ring-slate-500/20', dot: 'bg-slate-400', label: 'New' },
}

export function StatusBadge({ value, label, size = 'sm', dot = true }) {
  const key = String(value || '').toLowerCase()
  const config = badgeMap[key] || {
    cls: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    dot: 'bg-slate-400',
    label: value || 'Unknown',
  }
  const sizeCls = size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset whitespace-nowrap ${sizeCls} ${config.cls}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dot}`} />}
      {label || config.label}
    </span>
  )
}

export function StockBadge({ stock, reorderPoint = 5 }) {
  if (stock <= 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20 whitespace-nowrap tabular-nums">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
        Out of stock
      </span>
    )
  }
  if (stock <= reorderPoint) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20 whitespace-nowrap tabular-nums">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        Low: {stock}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 whitespace-nowrap tabular-nums">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      In stock: {stock}
    </span>
  )
}
