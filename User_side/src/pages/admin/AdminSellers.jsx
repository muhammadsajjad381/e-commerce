import { useMemo, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { FiStar, FiEye } from 'react-icons/fi'
import DataTable from '../../components/erp/DataTable'
import { SlideDrawer } from '../../components/erp/Modal'
import { StockBadge } from '../../components/erp/StatusBadge'
import { addToast } from '../../store/uiSlice'
import { formatCurrency } from '../../utils/format'

function AdminSellers() {
  const products = useSelector((state) => state.products.items)
  const orders = useSelector((state) => state.orders.items)
  const settings = useSelector((state) => state.settings)
  const dispatch = useDispatch()
  const [activeSeller, setActiveSeller] = useState(null)

  const commissionRate = settings.commissionRate ?? 0.1

  const sellers = useMemo(() => {
    const sellerMap = {}
    products.forEach((p) => {
      if (!sellerMap[p.seller]) {
        sellerMap[p.seller] = {
          id: p.seller,
          name: p.seller,
          products: 0,
          lowStock: 0,
          units: 0,
          revenue: 0,
          ratingSum: 0,
          ratingCount: 0,
        }
      }
      sellerMap[p.seller].products += 1
      if (p.stock <= (p.reorderPoint || 5)) sellerMap[p.seller].lowStock += 1
      if (p.rating > 0) {
        sellerMap[p.seller].ratingSum += p.rating
        sellerMap[p.seller].ratingCount += 1
      }
    })

    const productsById = new Map(products.map((p) => [p.id, p]))
    orders
      .filter((o) => o.status !== 'cancelled')
      .forEach((o) => {
        o.items.forEach((it) => {
          const p = productsById.get(it.id)
          const key = p?.seller || it.seller
          if (key && sellerMap[key]) {
            sellerMap[key].units += it.qty
            sellerMap[key].revenue += it.price * it.qty
          }
        })
      })

    return Object.values(sellerMap)
      .map((s) => {
        const commission = Math.round(s.revenue * commissionRate)
        return {
          ...s,
          commission,
          payout: s.revenue - commission,
          avgRating: s.ratingCount > 0 ? (s.ratingSum / s.ratingCount).toFixed(1) : '—',
        }
      })
      .sort((a, b) => b.revenue - a.revenue)
  }, [products, orders, commissionRate])

  const activeProducts = useMemo(
    () => (activeSeller ? products.filter((p) => p.seller === activeSeller.name) : []),
    [products, activeSeller]
  )

  const columns = [
    {
      key: 'name',
      label: 'Vendor Store',
      sortable: true,
      render: (s) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
            {s.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{s.name}</p>
            <p className="text-[10px] text-amber-600 font-medium inline-flex items-center gap-0.5">
              <FiStar size={10} fill="currentColor" /> {s.avgRating} avg rating
            </p>
          </div>
        </div>
      ),
    },
    { key: 'products', label: 'SKUs', align: 'center', sortable: true },
    {
      key: 'lowStock',
      label: 'Low Stock',
      align: 'center',
      sortable: true,
      render: (s) => (
        <span className={`font-semibold tabular-nums ${s.lowStock > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
          {s.lowStock}
        </span>
      ),
    },
    { key: 'units', label: 'Units Sold', align: 'right', sortable: true },
    {
      key: 'revenue',
      label: 'Gross GMV',
      align: 'right',
      sortable: true,
      render: (s) => <span className="font-bold text-slate-900 tabular-nums">{formatCurrency(s.revenue)}</span>,
    },
    {
      key: 'commission',
      label: `Fee (${Math.round(commissionRate * 100)}%)`,
      align: 'right',
      sortable: true,
      render: (s) => <span className="text-slate-500 tabular-nums">{formatCurrency(s.commission)}</span>,
    },
    {
      key: 'payout',
      label: 'Net Payout',
      align: 'right',
      sortable: true,
      render: (s) => <span className="font-bold text-emerald-700 tabular-nums">{formatCurrency(s.payout)}</span>,
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (s) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setActiveSeller(s)
          }}
          className="p-1.5 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50"
          title="View Vendor Profile"
        >
          <FiEye size={15} />
        </button>
      ),
    },
  ]

  return (
    <>
      <DataTable
        data={sellers}
        columns={columns}
        onRowClick={(s) => setActiveSeller(s)}
        searchPlaceholder="Search vendor stores..."
        searchKeys={['name']}
        exportFileName="markethub-vendors"
        exportColumns={[
          { header: 'Vendor', key: 'name' },
          { header: 'SKUs', key: 'products' },
          { header: 'Low Stock', key: 'lowStock' },
          { header: 'Units Sold', key: 'units' },
          { header: 'Gross GMV', key: 'revenue' },
          { header: 'Commission', key: 'commission' },
          { header: 'Net Payout', key: 'payout' },
          { header: 'Avg Rating', key: 'avgRating' },
        ]}
        onExportSuccess={(n) => dispatch(addToast({ title: 'Vendors Exported', message: `${n} rows saved.`, type: 'info' }))}
      />

      <SlideDrawer
        open={Boolean(activeSeller)}
        onClose={() => setActiveSeller(null)}
        title={activeSeller?.name || ''}
        subtitle="Vendor Scorecard & SKU Catalog"
      >
        {activeSeller && (
          <div className="flex flex-col gap-5 text-xs">
            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-slate-500 text-[11px]">Gross Revenue</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{formatCurrency(activeSeller.revenue)}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <p className="text-emerald-700 text-[11px]">Net Payout</p>
                <p className="text-base font-extrabold text-emerald-800 mt-0.5">{formatCurrency(activeSeller.payout)}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-slate-500 text-[11px]">Units Shipped</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{activeSeller.units}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-slate-500 text-[11px]">Platform Fee</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{formatCurrency(activeSeller.commission)}</p>
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-2.5">
                Listed SKUs ({activeProducts.length})
              </p>
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {activeProducts.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 p-3 bg-white">
                    <img src={p.image} alt={p.title} className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{p.title}</p>
                      <p className="font-mono text-[10px] text-slate-400">{p.sku}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-slate-900 tabular-nums">{formatCurrency(p.price)}</p>
                      <div className="mt-0.5"><StockBadge stock={p.stock} reorderPoint={p.reorderPoint} /></div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </SlideDrawer>
    </>
  )
}

export default AdminSellers
