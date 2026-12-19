import { useMemo, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { FiEye, FiMapPin, FiPhone } from 'react-icons/fi'
import DataTable from '../../components/erp/DataTable'
import { SlideDrawer } from '../../components/erp/Modal'
import { StatusBadge } from '../../components/erp/StatusBadge'
import { addToast } from '../../store/uiSlice'
import { formatCurrency, formatDate } from '../../utils/format'

function AdminCustomers() {
  const orders = useSelector((state) => state.orders.items)
  const dispatch = useDispatch()
  const [selected, setSelected] = useState(null)

  const customers = useMemo(() => {
    const map = {}
    orders.forEach((o) => {
      const name = o.shippingAddress?.fullName?.trim() || 'Guest'
      const phone = o.shippingAddress?.phone?.trim() || ''
      const key = `${name.toLowerCase()}|${phone}`
      if (!map[key]) {
        map[key] = {
          id: key,
          name,
          phone,
          city: o.shippingAddress?.city || '—',
          address: o.shippingAddress?.address || '',
          orderCount: 0,
          spent: 0,
          lastOrder: o.date,
          orders: [],
        }
      }
      map[key].orderCount += 1
      if (o.status !== 'cancelled') map[key].spent += o.total
      if (new Date(o.date) > new Date(map[key].lastOrder)) map[key].lastOrder = o.date
      map[key].orders.push(o)
    })

    return Object.values(map)
      .map((c) => ({
        ...c,
        tier: c.spent >= 10000 || c.orderCount >= 3 ? 'vip' : c.orderCount >= 2 ? 'regular' : 'new',
      }))
      .sort((a, b) => b.spent - a.spent)
  }, [orders])

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      sortable: true,
      render: (c) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center shrink-0">
            {c.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{c.name}</p>
            <p className="text-[11px] text-slate-400 tabular-nums">{c.phone}</p>
          </div>
        </div>
      ),
    },
    { key: 'city', label: 'City', sortable: true },
    {
      key: 'tier',
      label: 'Segment',
      sortable: true,
      render: (c) => <StatusBadge value={c.tier} size="xs" />,
    },
    { key: 'orderCount', label: 'Orders', align: 'center', sortable: true },
    {
      key: 'lastOrder',
      label: 'Last Order',
      sortable: true,
      sortValue: (c) => new Date(c.lastOrder).getTime(),
      render: (c) => <span className="text-slate-500 tabular-nums">{formatDate(c.lastOrder)}</span>,
    },
    {
      key: 'spent',
      label: 'Lifetime Value',
      align: 'right',
      sortable: true,
      render: (c) => <span className="font-bold text-slate-900 tabular-nums">{formatCurrency(c.spent)}</span>,
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (c) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setSelected(c)
          }}
          className="p-1.5 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50"
          title="View Customer History"
        >
          <FiEye size={15} />
        </button>
      ),
    },
  ]

  return (
    <>
      <DataTable
        data={customers}
        columns={columns}
        onRowClick={(c) => setSelected(c)}
        searchPlaceholder="Search customer name, phone, city..."
        searchKeys={['name', 'phone', 'city']}
        exportFileName="markethub-customers-crm"
        exportColumns={[
          { header: 'Name', key: 'name' },
          { header: 'Phone', key: 'phone' },
          { header: 'City', key: 'city' },
          { header: 'Segment', key: 'tier' },
          { header: 'Orders', key: 'orderCount' },
          { header: 'Lifetime Value', key: 'spent' },
          { header: 'Last Order', accessor: (c) => formatDate(c.lastOrder) },
        ]}
        onExportSuccess={(n) => dispatch(addToast({ title: 'CRM Exported', message: `${n} customer(s) exported.`, type: 'info' }))}
      />

      <SlideDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ''}
        subtitle={selected ? `CRM Segment: ${selected.tier.toUpperCase()}` : ''}
      >
        {selected && (
          <div className="flex flex-col gap-5 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-1.5">
              <div className="flex items-center justify-between mb-1">
                <StatusBadge value={selected.tier} />
                <span className="font-extrabold text-sm text-orange-600 tabular-nums">
                  LTV {formatCurrency(selected.spent)}
                </span>
              </div>
              <p className="flex items-center gap-1.5 text-slate-700">
                <FiPhone size={12} className="text-slate-400" /> {selected.phone}
              </p>
              <p className="flex items-start gap-1.5 text-slate-700">
                <FiMapPin size={12} className="text-slate-400 mt-0.5 shrink-0" />
                <span>{selected.address}, {selected.city}</span>
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-2.5">
                Order History ({selected.orders.length})
              </p>
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                {selected.orders.map((o) => (
                  <li key={o.id} className="p-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono font-bold text-slate-900">{o.id}</p>
                      <p className="text-[11px] text-slate-400">{formatDate(o.date)} · {o.items.length} line(s)</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900 tabular-nums">{formatCurrency(o.total)}</p>
                      <div className="mt-1"><StatusBadge value={o.status} size="xs" /></div>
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

export default AdminCustomers
