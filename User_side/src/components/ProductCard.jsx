import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiHeart, FiShoppingCart, FiStar, FiCheck } from 'react-icons/fi'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../store/cartSlice'
import { toggleWishlist } from '../store/wishlistSlice'
import { addToast } from '../store/uiSlice'
import { formatCurrency } from '../utils/format'

function ProductCard({ product, layout = 'grid' }) {
  const dispatch = useDispatch()
  const [justAdded, setJustAdded] = useState(false)
  const wishlistItems = useSelector((state) => state.wishlist.items)
  const isWishlisted = wishlistItems.some((item) => item.id === product.id)
  const outOfStock = product.stock <= 0

  const handleAddToCart = (e) => {
    e.preventDefault()
    if (outOfStock) return
    dispatch(
      addToCart({
        id: product.id,
        sku: product.sku,
        title: product.title,
        price: product.price,
        image: product.image,
        seller: product.seller,
        stock: product.stock,
        qty: 1,
      })
    )
    dispatch(
      addToast({
        title: 'Added to Cart',
        message: product.title,
        type: 'success',
        duration: 2200,
      })
    )
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1200)
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    dispatch(
      toggleWishlist({
        id: product.id,
        sku: product.sku,
        title: product.title,
        price: product.price,
        oldPrice: product.oldPrice,
        image: product.image,
        stock: product.stock,
        seller: product.seller,
      })
    )
    dispatch(
      addToast({
        title: isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist',
        message: product.title,
        type: 'info',
        duration: 1800,
      })
    )
  }

  if (layout === 'list') {
    return (
      <div className="bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-md transition p-3 sm:p-4 flex gap-4">
        <Link to={`/product/${product.id}`} className="relative shrink-0 w-28 h-28 sm:w-36 sm:h-36 rounded-lg overflow-hidden bg-slate-100">
          <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
          {product.discount > 0 && (
            <span className="absolute top-2 left-2 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md tabular-nums">
              −{product.discount}%
            </span>
          )}
        </Link>

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {product.sku && <span className="font-mono text-[10px] text-slate-400">{product.sku}</span>}
              <span className="text-[10px] font-medium uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                {product.condition}
              </span>
              <span className="text-[11px] text-slate-400">by {product.seller}</span>
            </div>
            <Link to={`/product/${product.id}`}>
              <h3 className="text-sm sm:text-base font-semibold text-slate-900 hover:text-orange-600 transition line-clamp-1">
                {product.title}
              </h3>
            </Link>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{product.description}</p>
            <div className="flex items-center gap-3 mt-2 text-xs">
              <span className="inline-flex items-center gap-1 text-amber-500 font-semibold tabular-nums">
                <FiStar size={12} fill="currentColor" />
                {product.rating || 0}
                <span className="text-slate-400 font-normal">({product.reviews || 0})</span>
              </span>
              <span className={outOfStock ? 'text-rose-600 font-medium' : product.stock <= 5 ? 'text-amber-600 font-medium' : 'text-emerald-600 font-medium'}>
                {outOfStock ? 'Out of stock' : product.stock <= 5 ? `Only ${product.stock} left` : `${product.stock} in stock`}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-slate-900 tabular-nums">{formatCurrency(product.price)}</span>
              {product.oldPrice && (
                <span className="text-xs text-slate-400 line-through tabular-nums">{formatCurrency(product.oldPrice)}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleWishlist}
                className={`p-2 rounded-lg border transition ${
                  isWishlisted ? 'border-rose-200 bg-rose-50 text-rose-600' : 'border-slate-200 text-slate-500 hover:border-slate-300'
                }`}
              >
                <FiHeart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 transition"
              >
                {justAdded ? <FiCheck size={14} /> : <FiShoppingCart size={14} />}
                {outOfStock ? 'Out of Stock' : justAdded ? 'Added' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5 transition-all group flex flex-col">
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden bg-slate-100">
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-40 sm:h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {product.discount > 0 && (
            <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm tabular-nums">
              −{product.discount}%
            </span>
          )}
          {product.condition === 'used' && (
            <span className="bg-slate-900/85 text-white text-[9px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md">
              Pre-Owned
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          className={`absolute top-2.5 right-2.5 bg-white/95 backdrop-blur rounded-full p-2 shadow-sm border border-slate-200/80 transition ${
            isWishlisted ? 'opacity-100 text-rose-600' : 'opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-600'
          }`}
          aria-label="Toggle wishlist"
        >
          <FiHeart size={14} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        {outOfStock && (
          <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center">
            <span className="px-3 py-1 bg-white text-slate-900 text-[11px] font-bold uppercase tracking-wider rounded-full shadow">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="p-3 sm:p-3.5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 mb-1">
          <span className="truncate font-medium">{product.brand || product.seller}</span>
          <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold shrink-0 tabular-nums">
            <FiStar size={11} fill="currentColor" />
            {product.rating || 0}
          </span>
        </div>

        <Link to={`/product/${product.id}`} className="flex-1">
          <h3 className="text-xs sm:text-[13px] font-semibold text-slate-900 line-clamp-2 leading-snug group-hover:text-orange-600 transition min-h-[2.2rem]">
            {product.title}
          </h3>
        </Link>

        <div className="mt-2 flex items-baseline gap-2 flex-wrap">
          <span className="text-slate-900 font-extrabold text-sm sm:text-base tabular-nums">
            {formatCurrency(product.price)}
          </span>
          {product.oldPrice && (
            <span className="text-slate-400 text-[11px] line-through tabular-nums">
              {formatCurrency(product.oldPrice)}
            </span>
          )}
        </div>

        <div className="mt-1.5 flex items-center justify-between text-[10px] tabular-nums">
          <span className={outOfStock ? 'text-rose-600 font-medium' : product.stock <= 5 ? 'text-amber-600 font-medium' : 'text-emerald-600 font-medium'}>
            {outOfStock ? 'Unavailable' : product.stock <= 5 ? `Low stock · ${product.stock}` : `In stock · ${product.stock}`}
          </span>
          {product.sku && <span className="font-mono text-slate-300 hidden sm:inline">{product.sku}</span>}
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className={`mt-3 w-full flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-lg transition ${
            justAdded
              ? 'bg-emerald-600 text-white'
              : outOfStock
              ? 'bg-slate-100 text-slate-400'
              : 'bg-slate-900 text-white hover:bg-orange-600'
          }`}
        >
          {justAdded ? <FiCheck size={14} /> : <FiShoppingCart size={13} />}
          {outOfStock ? 'Out of Stock' : justAdded ? 'Added to Cart' : 'Add to Cart'}
        </button>
      </div>
    </div>
  )
}

export default ProductCard
