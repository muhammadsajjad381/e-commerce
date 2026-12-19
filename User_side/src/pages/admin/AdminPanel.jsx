import { Link, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  FiGrid,
  FiPackage,
  FiBox,
  FiUsers,
  FiUserCheck,
  FiDollarSign,
  FiActivity,
  FiSettings,
  FiPlus,
} from 'react-icons/fi'
import ErpShell from '../../components/erp/ErpShell'
import AdminOverview from './AdminOverview'
import AdminOrders from './AdminOrders'
import AdminProducts from './AdminProducts'
import AdminSellers from './AdminSellers'
import AdminCustomers from './AdminCustomers'
import AdminFinance from './AdminFinance'
import AdminAudit from './AdminAudit'
import AdminSettings from './AdminSettings'

const pageMeta = {
  overview: {
    title: 'Executive Overview',
    desc: 'Real-time marketplace KPIs, revenue velocity, stock health, and operational alerts',
  },
  orders: {
    title: 'Order Fulfillment',
    desc: 'Track shipments, manage status workflows, update courier tracking, and print invoices',
  },
  products: {
    title: 'Inventory & SKU Master',
    desc: 'Warehouse stock controls, margins, reorder alerts, and bulk catalog management',
  },
  sellers: {
    title: 'Vendors & Payouts',
    desc: 'Vendor scorecards, commission calculations, and SKU performance analysis',
  },
  customers: {
    title: 'Customers (CRM)',
    desc: 'Customer lifetime value, VIP segmentation, and complete order histories',
  },
  finance: {
    title: 'Finance & Tax Invoices',
    desc: 'P&L snapshot, COD receivables, platform commissions, and commercial invoice ledger',
  },
  audit: {
    title: 'Audit Trail & Logs',
    desc: 'Chronological operational trail of stock adjustments, order updates, and system changes',
  },
  settings: {
    title: 'ERP System Settings',
    desc: 'Configure shipping fees, tax rates, commissions, backups, and demo data reset',
  },
}

function AdminPanel() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tab') || 'overview'
  const activeTab = pageMeta[rawTab] ? rawTab : 'overview'

  const orders = useSelector((state) => state.orders.items)
  const products = useSelector((state) => state.products.items)

  const pendingOrders = orders.filter((o) => o.status === 'processing').length
  const lowStockCount = products.filter((p) => p.stock <= (p.reorderPoint || 5)).length

  const setActiveTab = (tab) => {
    setSearchParams(tab === 'overview' ? {} : { tab })
  }

  const navGroups = [
    {
      label: 'Operations',
      items: [
        { id: 'overview', label: 'Overview', icon: FiGrid },
        { id: 'orders', label: 'Orders', icon: FiPackage, badge: pendingOrders },
        { id: 'products', label: 'Inventory & SKUs', icon: FiBox, badge: lowStockCount },
      ],
    },
    {
      label: 'Directory & CRM',
      items: [
        { id: 'sellers', label: 'Vendors & Payouts', icon: FiUsers },
        { id: 'customers', label: 'Customers CRM', icon: FiUserCheck },
      ],
    },
    {
      label: 'Finance & Governance',
      items: [
        { id: 'finance', label: 'Finance & Invoices', icon: FiDollarSign },
        { id: 'audit', label: 'Audit Trail', icon: FiActivity },
        { id: 'settings', label: 'System Settings', icon: FiSettings },
      ],
    },
  ]

  const meta = pageMeta[activeTab]

  return (
    <ErpShell
      portalName="Admin ERP"
      portalSubtitle="Enterprise Console"
      navGroups={navGroups}
      activeId={activeTab}
      onSelectNav={setActiveTab}
      pageTitle={meta.title}
      pageDescription={meta.desc}
      headerActions={
        <Link
          to="/seller/products/new"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-600 text-white text-xs font-semibold hover:bg-orange-700 transition shadow-sm"
        >
          <FiPlus size={14} /> Add SKU
        </Link>
      }
    >
      {activeTab === 'overview' && <AdminOverview onNavigateTab={setActiveTab} />}
      {activeTab === 'orders' && <AdminOrders />}
      {activeTab === 'products' && <AdminProducts />}
      {activeTab === 'sellers' && <AdminSellers />}
      {activeTab === 'customers' && <AdminCustomers />}
      {activeTab === 'finance' && <AdminFinance />}
      {activeTab === 'audit' && <AdminAudit />}
      {activeTab === 'settings' && <AdminSettings />}
    </ErpShell>
  )
}

export default AdminPanel
