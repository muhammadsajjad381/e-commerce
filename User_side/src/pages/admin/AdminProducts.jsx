import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiEye, FiTrash2, FiPlus, FiSliders, FiArchive, FiCheck } from 'react-icons/fi'
import DataTable from '../../components/erp/DataTable'
import { StatusBadge, StockBadge } from '../../components/erp/StatusBadge'
import StockAdjustModal from '../../components/erp/StockAdjustModal'
import { ConfirmDialog } from '../../components/erp/Modal'
import { deleteProduct, bulkUpdateStatus, bulkDeleteProducts } from '../../store/productSlice'
import { logActivity } from '../../store/auditSlice'
import { addToast } from '../../store/uiSlice'
import { calculateMarginPercent, formatCurrency } from '../../utils/format'

function AdminProducts() {
  const products = useSelector((state) => state.products.items)
  const user = useSelector((state) => state.auth.user)
  const dispatch = useDispatch()

  const [sellerFilter, setSellerFilter] = useState('all')
  const [stockFilter, setStockFilter] = useState('all')
  const [adjustTarget, setAdjustTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const sellers = useMemo(() => [...new Set(products.map((p) => p.seller))], [products])

  const filtered = useMemo(
    () =>
      products.filter((p) => {
        if (sellerFilter !== 'all' && p.seller !== sellerFilter) return false
        if (stockFilter === 'low' && p.stock > (p.reorderPoint || 5)) return false
        if (stockFilter === 'out' && p.stock > 0) return false
        if (stockFilter === 'healthy' && p.stock <= (p.reorderPoint || 5)) return false
        return true
      }),
    [products, sellerFilter, stockFilter]
  )

  const columns = [
    {
      key: 'title',
      label: 'Product / SKU',
      sortable: true,
      render: (p) => (
        <div className="flex items-center gap-3 min-w-[210px]">
          <img src={p.image} alt={p.title} className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 truncate max-w-[220px]">{p.title}</p>
            <p className="font-mono text-[10px] text-slate-400">
              {p.sku} · <span className="font-sans">{p.warehouseBin || 'WH-LHR-A1'}</span>
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'seller',
      label: 'Vendor',
      sortable: true,
      render: (p) => (
        <div>
          <p className="font-medium text-slate-800">{p.seller}</p>
          <p className="text-[11px] text-slate-400 capitalize">{p.category}</p>
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Price / Cost',
      align: 'right',
      sortable: true,
      render: (p) => (
        <div className="tabular-nums">
          <p className="font-bold text-slate-900">{formatCurrency(p.price)}</p>
          <p className="text-[10px] text-slate-400">Cost: {formatCurrency(p.costPrice)}</p>
        </div>
      ),
    },
    {
      key: 'margin',
      label: 'Margin',
      align: 'right',
      sortable: true,
      sortValue: (p) => calculateMarginPercent(p.price, p.costPrice),
      render: (p) => {
        const m = calculateMarginPercent(p.price, p.costPrice)
        return (
          <span className={`font-semibold tabular-nums ${m >= 35 ? 'text-emerald-700' : m >= 20 ? 'text-slate-700' : 'text-amber-700'}`}>
            {m}%
          </span>
        )
      },
    },
    {
      key: 'stock',
      label: 'Stock Level',
      sortable: true,
      render: (p) => <StockBadge stock={p.stock} reorderPoint={p.reorderPoint} />,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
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
            title="Adjust Stock"
            onClick={() => setAdjustTarget(p)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition"
          >
            <FiSliders size={14} />
          </button>
          <Link
            to={`/product/${p.id}`}
            title="View Storefront Page"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            <FiEye size={14} />
          </Link>
          <button
            type="button"
            title="Delete SKU"
            onClick={() => setDeleteTarget(p)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
          >
            <FiTrash2 size={14} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <>
      <DataTable
        data={filtered}
        columns={columns}
        selectable
        searchPlaceholder="Search SKU, title, vendor, bin..."
        searchKeys={['title', 'sku', 'seller', 'brand', 'category', 'warehouseBin']}
        exportFileName="markethub-inventory"
        exportColumns={[
          { header: 'SKU', key: 'sku' },
          { header: 'Title', key: 'title' },
          { header: 'Vendor', key: 'seller' },
          { header: 'Category', key: 'category' },
          { header: 'Selling Price', key: 'price' },
          { header: 'Cost Price', key: 'costPrice' },
          { header: 'Margin %', accessor: (p) => calculateMarginPercent(p.price, p.costPrice) },
          { header: 'Stock', key: 'stock' },
          { header: 'Warehouse Bin', key: 'warehouseBin' },
          { header: 'Status', key: 'status' },
        ]}
        onExportSuccess={(n) => dispatch(addToast({ title: 'Inventory Exported', message: `${n} SKUs saved to CSV.`, type: 'info' }))}
        toolbarExtra={
          <Link
            to="/seller/products/new"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-orange-600 text-white text-xs font-semibold rounded-lg hover:bg-orange-700 transition"
          >
            <FiPlus size={14} /> New SKU
          </Link>
        }
        filters={
          <>
            <select
              value={sellerFilter}
              onChange={(e) => setSellerFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-orange-500"
            >
              <option value="all">All vendors</option>
              {sellers.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-orange-500"
            >
              <option value="all">All stock levels</option>
              <option value="low">Low / Reorder</option>
              <option value="out">Out of Stock</option>
              <option value="healthy">Healthy Stock</option>
            </select>
          </>
        }
        bulkActions={(ids, clear) => (
          <>
            <button
              type="button"
              onClick={() => {
                dispatch(bulkUpdateStatus({ ids, status: 'active' }))
                dispatch(addToast({ title: 'Bulk Activated', message: `${ids.length} SKU(s) set active.`, type: 'success' }))
                clear()
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
            >
              <FiCheck size={12} /> Set Active
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch(bulkUpdateStatus({ ids, status: 'archived' }))
                dispatch(addToast({ title: 'Bulk Archived', message: `${ids.length} SKU(s) archived.`, type: 'info' }))
                clear()
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-semibold"
            >
              <FiArchive size={12} /> Archive
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch(bulkDeleteProducts(ids))
                dispatch(
                  logActivity({
                    actor: user?.name || 'Admin',
                    role: user?.role || 'admin',
                    module: 'Inventory',
                    action: 'Bulk Delete SKUs',
                    details: `Removed ${ids.length} product SKU(s) from catalog`,
                    severity: 'danger',
                  })
                )
                dispatch(addToast({ title: 'Deleted SKUs', message: `${ids.length} item(s) removed.`, type: 'warning' }))
                clear()
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold"
            >
              <FiTrash2 size={12} /> Delete
            </button>
          </>
        )}
      />

      <StockAdjustModal
        product={adjustTarget}
        open={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove SKU from Catalog?"
        message={`This will permanently delete "${deleteTarget?.title}" (${deleteTarget?.sku}) from the marketplace inventory.`}
        confirmLabel="Delete SKU"
        onConfirm={() => {
          dispatch(deleteProduct(deleteTarget.id))
          dispatch(
            logActivity({
              actor: user?.name || 'Admin',
              role: user?.role || 'admin',
              module: 'Inventory',
              action: 'SKU Deleted',
              details: `${deleteTarget.sku} (${deleteTarget.title}) removed`,
              severity: 'warning',
            })
          )
          dispatch(addToast({ title: 'SKU Removed', message: deleteTarget.title, type: 'warning' }))
        }}
      />
    </>
  )
}

export default AdminProducts
