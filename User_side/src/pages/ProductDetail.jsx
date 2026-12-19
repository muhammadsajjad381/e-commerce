import { useMemo, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiHeart,
  FiShoppingCart,
  FiStar,
  FiMinus,
  FiPlus,
  FiTruck,
  FiShield,
  FiZap,
  FiPackage,
  FiCheckCircle,
  FiRefreshCw,
} from 'react-icons/fi'
import { addToCart } from '../store/cartSlice'
import { toggleWishlist } from '../store/wishlistSlice'
import { addToast } from '../store/uiSlice'
import ProductCard from '../components/ProductCard'
import { StockBadge } from '../components/erp/StatusBadge'
import { formatCurrency } from '../utils/format'

function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const products = useSelector((state) => state.products.items)
  const product = products.find((p) => p.id === Number(id))
  const wishlistItems = useSelector((state) => state.wishlist.items)

  const [activeImage, setActiveImage] = useState(0)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('specs')

  const related = useMemo(() => {
    if (!product) return []
    return products
      .filter((p) => p.id !== product.id && p.category === product.category && p.status !== 'archived')
      .slice(0, 4)
  }, [products, product])

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 text-sm mb-3">Product SKU not found.</p>
        <Link to="/" className="text-orange-600 font-semibold text-sm hover:underline">
          ← Return to Storefront
        </Link>
      </div>
    )
  }

  const gallery = product.images?.length ? product.images : [product.image]
  const isWishlisted = wishlistItems.some((item) => item.id === product.id)
  const outOfStock = product.stock <= 0

  const addPayload = {
    id: product.id,
    sku: product.sku,
    title: product.title,
    price: product.price,
    image: gallery[0],
    seller: product.seller,
    stock: product.stock,
    qty,
  }

  const handleAddToCart = () => {
    if (outOfStock) return
    dispatch(addToCart(addPayload))
    dispatch(addToast({ title: 'Added to Cart', message: `${qty} × ${product.title}`, type: 'success' }))
  }

  const handleBuyNow = () => {
    if (outOfStock) return
    dispatch(addToCart(addPayload))
    navigate('/checkout')
  }

  const handleWishlist = () => {
    dispatch(
      toggleWishlist({
        id: product.id,
        sku: product.sku,
        title: product.title,
        price: product.price,
        oldPrice: product.oldPrice,
        image: gallery[0],
        stock: product.stock,
        seller: product.seller,
      })
    )
    dispatch(addToast({ title: isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist', type: 'info' }))
  }

  const stockPct = Math.min(100, Math.round((product.stock / Math.max(product.reorderPoint * 3, 20)) * 100))

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-7">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-500 mb-5 flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-orange-600">Home</Link>
        <span>/</span>
        <Link to={`/category/${product.category}`} className="capitalize hover:text-orange-600">
          {product.category.replace('-', ' ')}
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-medium truncate max-w-xs">{product.title}</span>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
          {/* LEFT: Gallery */}
          <div className="lg:col-span-5">
            <div className="relative w-full aspect-square bg-slate-100 border border-slate-200 rounded-2xl overflow-hidden mb-3">
              <img
                src={gallery[activeImage] || gallery[0]}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              {product.discount > 0 && (
                <span className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow">
                  Save {product.discount}%
                </span>
              )}
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden border-2 transition ${
                    activeImage === idx ? 'border-orange-500 shadow-sm' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: Details */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {product.sku && (
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                  SKU: {product.sku}
                </span>
              )}
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                {product.condition === 'used' ? 'Pre-Owned' : 'Brand New'}
              </span>
              <StockBadge stock={product.stock} reorderPoint={product.reorderPoint} />
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">
              {product.title}
            </h1>

            <div className="flex items-center gap-3 flex-wrap mt-2.5 text-xs">
              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded-md tabular-nums">
                <FiStar size={13} fill="currentColor" />
                {product.rating || 0}
              </span>
              <span className="text-slate-500">{product.reviews || 0} verified reviews</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-600">
                Sold by <strong className="text-slate-900">{product.seller}</strong>
              </span>
            </div>

            {/* Price Box */}
            <div className="mt-5 p-4 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                    {formatCurrency(product.price)}
                  </span>
                  {product.oldPrice && (
                    <span className="text-slate-400 line-through text-sm tabular-nums">
                      {formatCurrency(product.oldPrice)}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                  Inclusive of standard marketplace protection · Eligible for promo codes
                </p>
              </div>
              {product.warehouseBin && (
                <div className="text-right text-[11px] text-slate-500">
                  <p className="uppercase tracking-wider text-[9px] font-semibold text-slate-400">Dispatch Hub</p>
                  <p className="font-mono font-semibold text-slate-700">{product.warehouseBin}</p>
                </div>
              )}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mt-5">{product.description}</p>

            {/* Stock Health Meter */}
            <div className="mt-5">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-600">Live Warehouse Allocation</span>
                <span className="font-semibold text-slate-900 tabular-nums">{product.stock} units available</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    product.stock === 0 ? 'bg-rose-500' : product.stock <= 5 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${stockPct}%` }}
                />
              </div>
            </div>

            {/* Qty + Actions */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <div className="flex items-center border border-slate-200 rounded-xl bg-white w-fit">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-3 hover:bg-slate-50 rounded-l-xl text-slate-600"
                  disabled={outOfStock}
                >
                  <FiMinus size={14} />
                </button>
                <span className="px-5 text-sm font-bold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="p-3 hover:bg-slate-50 rounded-r-xl text-slate-600"
                  disabled={outOfStock}
                >
                  <FiPlus size={14} />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-slate-900 text-white py-3 px-5 rounded-xl text-sm font-semibold hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 transition"
              >
                <FiShoppingCart size={16} />
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-orange-600 text-white py-3 px-5 rounded-xl text-sm font-semibold hover:bg-orange-700 disabled:bg-slate-200 disabled:text-slate-400 transition shadow-sm"
              >
                <FiZap size={16} />
                Buy Now
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                className={`p-3 rounded-xl border transition ${
                  isWishlisted
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
                aria-label="Toggle wishlist"
              >
                <FiHeart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Enterprise SLA Strip */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-5 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50">
                <FiTruck size={15} className="text-orange-600 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800">24–48h Dispatch</p>
                  <p className="text-[11px] text-slate-500">Tracked nationwide</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50">
                <FiShield size={15} className="text-orange-600 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800">{product.warranty || 'Verified Genuine'}</p>
                  <p className="text-[11px] text-slate-500">Seller backed</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50">
                <FiRefreshCw size={15} className="text-orange-600 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800">7-Day Returns</p>
                  <p className="text-[11px] text-slate-500">Easy replacement</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Information */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="flex gap-2 border-b border-slate-200 mb-5 overflow-x-auto">
            {[
              { id: 'specs', label: 'Specifications' },
              { id: 'shipping', label: 'Logistics & Returns' },
              { id: 'reviews', label: `Customer Reviews (${product.reviews || 0})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition ${
                  tab === t.id
                    ? 'border-orange-600 text-orange-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'specs' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs max-w-3xl">
              {[
                { k: 'SKU Code', v: product.sku || '—' },
                { k: 'Brand', v: product.brand || product.seller },
                { k: 'Vendor / Seller', v: product.seller },
                { k: 'Category', v: `${product.category} / ${product.subcategory}` },
                { k: 'Condition', v: product.condition === 'used' ? 'Pre-Owned' : 'Brand New' },
                { k: 'Warehouse Zone', v: product.warehouseBin || 'WH-LHR-A1' },
                { k: 'Estimated Weight', v: product.weight || '0.5 kg' },
                { k: 'Warranty', v: product.warranty || '7 Days Check Warranty' },
              ].map((row) => (
                <div key={row.k} className="flex justify-between gap-4 px-3.5 py-2.5 bg-slate-50 rounded-lg">
                  <span className="text-slate-500">{row.k}</span>
                  <span className="font-semibold text-slate-900 capitalize">{row.v}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'shipping' && (
            <div className="text-xs sm:text-sm text-slate-600 max-w-2xl flex flex-col gap-3">
              <p className="flex items-start gap-2">
                <FiPackage size={16} className="text-orange-600 mt-0.5 shrink-0" />
                <span>Orders placed before 4:00 PM PKT are picked and dispatched the same business day from our regional hub.</span>
              </p>
              <p className="flex items-start gap-2">
                <FiCheckCircle size={16} className="text-emerald-600 mt-0.5 shrink-0" />
                <span>Free nationwide shipping automatically applies on orders of Rs. 2,000 or more. Standard delivery is Rs. 150.</span>
              </p>
              <p className="flex items-start gap-2">
                <FiShield size={16} className="text-sky-600 mt-0.5 shrink-0" />
                <span>Every order includes a printable commercial tax invoice and 7-day inspection window.</span>
              </p>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <p className="text-4xl font-extrabold text-slate-900 tabular-nums">{product.rating || 0}</p>
                <p className="text-amber-500 flex items-center justify-center gap-0.5 my-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <FiStar key={i} size={14} fill={i < Math.round(product.rating || 0) ? 'currentColor' : 'none'} />
                  ))}
                </p>
                <p className="text-xs text-slate-500">Based on {product.reviews || 0} ratings</p>
              </div>

              <div className="md:col-span-2 flex flex-col gap-3 text-xs">
                {[
                  { name: 'Hamza S.', rating: 5, text: 'Fast dispatch and genuine packaging. Invoice arrived inside the box as promised.' },
                  { name: 'Mehwish A.', rating: 4, text: 'Solid quality for the price. Tracking number updated smoothly until delivery.' },
                ].map((rev) => (
                  <div key={rev.name} className="p-3.5 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-slate-900">{rev.name}</span>
                      <span className="text-amber-500 font-bold">{'★'.repeat(rev.rating)}</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{rev.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">Related SKUs in this Department</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default ProductDetail
