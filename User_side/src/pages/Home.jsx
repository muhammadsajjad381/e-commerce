import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  FiArrowRight,
  FiShield,
  FiLayers,
  FiTrendingUp,
  FiBox,
  FiZap,
  FiCheckCircle,
} from 'react-icons/fi'
import ProductCard from '../components/ProductCard'
import { categories } from '../data/categories'
import { formatCompactCurrency } from '../utils/format'

const showcaseTabs = [
  { id: 'all', label: 'All Catalog' },
  { id: 'deals', label: 'Flash Deals' },
  { id: 'top-rated', label: 'Top Rated' },
  { id: 'new', label: 'Brand New' },
  { id: 'used', label: 'Pre-Owned' },
]

function Home() {
  const products = useSelector((state) => state.products.items).filter((p) => p.status !== 'archived')
  const orders = useSelector((state) => state.orders.items)
  const [activeTab, setActiveTab] = useState('all')

  const liveMetrics = useMemo(() => {
    const activeSkus = products.length
    const sellers = new Set(products.map((p) => p.seller)).size
    const gmv = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)
    const onSale = products.filter((p) => p.discount > 0).length
    return { activeSkus, sellers, gmv, onSale }
  }, [products, orders])

  const dealProducts = useMemo(
    () => [...products].filter((p) => p.discount > 0).sort((a, b) => (b.discount || 0) - (a.discount || 0)).slice(0, 4),
    [products]
  )

  const filteredProducts = useMemo(() => {
    if (activeTab === 'deals') return products.filter((p) => p.discount > 0)
    if (activeTab === 'top-rated') return [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0))
    if (activeTab === 'new') return products.filter((p) => p.condition === 'new')
    if (activeTab === 'used') return products.filter((p) => p.condition === 'used')
    return products
  }, [products, activeTab])

  const countByCat = (slug) => products.filter((p) => p.category === slug).length

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-7 flex flex-col gap-8 sm:gap-10">
      {/* Enterprise Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 relative overflow-hidden rounded-2xl bg-slate-950 text-white p-6 sm:p-10 md:p-12 flex flex-col justify-between min-h-[280px]">
          <div
            className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-orange-600/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute right-10 bottom-0 w-64 h-64 rounded-full bg-sky-500/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-orange-300 mb-4">
              <FiZap size={12} />
              Enterprise Commerce & Live ERP Inventory
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Source Smarter. Sell Faster. Operate at{' '}
              <span className="text-orange-500">ERP Scale.</span>
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-300 mt-3 leading-relaxed">
              Verified vendors, live warehouse stock counts, commercial tax invoicing, and automated
              fulfillment — all inside Pakistan&apos;s modern commerce suite.
            </p>
          </div>

          <div className="relative z-10 mt-6 flex items-center gap-3 flex-wrap">
            <Link
              to="/category/electronics"
              className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-orange-600/25 transition"
            >
              Explore Catalog
              <FiArrowRight size={15} />
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition"
            >
              <FiShield size={15} className="text-orange-400" />
              Open Admin ERP
            </Link>
          </div>
        </div>

        {/* Right Live Operations Card */}
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500">Live Platform Snapshot</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div>
                <p className="text-lg sm:text-xl font-extrabold text-slate-900">{liveMetrics.activeSkus}</p>
                <p className="text-[11px] text-slate-500">Active SKUs</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-extrabold text-slate-900">{liveMetrics.sellers}</p>
                <p className="text-[11px] text-slate-500">Verified Vendors</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-extrabold text-orange-600">{formatCompactCurrency(liveMetrics.gmv)}</p>
                <p className="text-[11px] text-slate-500">Processed GMV</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-extrabold text-slate-900">{liveMetrics.onSale}</p>
                <p className="text-[11px] text-slate-500">Live Deals</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-600 to-amber-500 text-white rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-orange-100">
                Promo Codes Ready
              </p>
              <p className="text-base sm:text-lg font-extrabold mt-1">Save up to 15% on bulk carts</p>
              <p className="text-xs text-orange-100 mt-1">
                Use <span className="font-mono font-bold bg-white/20 px-1.5 py-0.5 rounded">BULK15</span> or{' '}
                <span className="font-mono font-bold bg-white/20 px-1.5 py-0.5 rounded">WELCOME10</span> at checkout.
              </p>
            </div>
            <Link
              to="/seller/dashboard"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-white hover:underline"
            >
              <FiLayers size={13} />
              Launch Seller Portal →
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Shop by Department</h2>
            <p className="text-xs text-slate-500">Browse live inventory across marketplace departments</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat) => {
            const count = countByCat(cat.slug)
            return (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                className="group bg-white border border-slate-200/80 rounded-xl p-4 hover:border-orange-500 hover:shadow-md transition flex flex-col items-center text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-50 group-hover:bg-orange-50 flex items-center justify-center text-2xl mb-2.5 transition">
                  {cat.icon}
                </div>
                <span className="text-xs font-bold text-slate-900 group-hover:text-orange-600 transition">
                  {cat.name}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Flash Deals Row */}
      {dealProducts.length > 0 && (
        <section className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                <FiTrendingUp size={16} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">Top Markdown Deals</h2>
                <p className="text-xs text-slate-500">Highest savings verified from active inventory</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('deals')
                document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
              }}
              className="text-xs font-semibold text-orange-600 hover:underline inline-flex items-center gap-1"
            >
              See all deals <FiArrowRight size={13} />
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {dealProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Main Catalog Showcase with Filter Tabs */}
      <section id="catalog-section">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base sm:text-xl font-bold text-slate-900">Featured Catalog</h2>
            <p className="text-xs text-slate-500">
              Showing {filteredProducts.length} real-time SKU listings synced with MarketHub ERP
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {showcaseTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Enterprise Workspace CTA Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-600 mb-2">
            <FiBox size={13} />
            Built-In Enterprise Operations
          </span>
          <h3 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Manage Inventory, Orders, Vendors & Finance from One Unified ERP
          </h3>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
            {[
              'Bulk SKU & stock adjustments',
              'Commercial print-ready invoices',
              'Real-time revenue & margin charts',
              'Full operational audit log',
            ].map((feat) => (
              <span key={feat} className="inline-flex items-center gap-1.5">
                <FiCheckCircle size={13} className="text-emerald-600" />
                {feat}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <Link
            to="/seller/dashboard"
            className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition"
          >
            Seller Portal
          </Link>
          <Link
            to="/admin"
            className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs sm:text-sm font-semibold hover:bg-orange-600 transition inline-flex items-center gap-2"
          >
            Launch Admin ERP
            <FiArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home
