import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { FiTrash2, FiShoppingCart, FiHeart, FiArrowRight } from 'react-icons/fi'
import { removeFromWishlist, clearWishlist } from '../store/wishlistSlice'
import { addToCart } from '../store/cartSlice'
import { addToast } from '../store/uiSlice'
import { formatCurrency } from '../utils/format'

function Wishlist() {
  const items = useSelector((state) => state.wishlist.items)
  const dispatch = useDispatch()

  const handleAddToCart = (item) => {
    dispatch(addToCart({ ...item, qty: 1 }))
    dispatch(addToast({ title: 'Added to Cart', message: item.title, type: 'success' }))
  }

  const handleAddAll = () => {
    items.forEach((item) => dispatch(addToCart({ ...item, qty: 1 })))
    dispatch(addToast({ title: 'All Items Added to Cart', message: `${items.length} SKU(s) moved to cart.`, type: 'success' }))
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-12">
          <FiHeart size={38} className="mx-auto text-slate-300 mb-3" />
          <h1 className="text-lg font-bold text-slate-900 mb-1">Your wishlist is empty</h1>
          <p className="text-xs text-slate-500 mb-5">Save SKUs here to track availability and move them into bulk orders later.</p>
          <Link to="/" className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-2.5 rounded-xl text-xs font-semibold hover:bg-orange-700">
            Browse Products <FiArrowRight size={13} />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-slate-900">
            Saved Wishlist <span className="text-slate-400 font-medium text-base tabular-nums">({items.length})</span>
          </h1>
          <p className="text-xs text-slate-500">Quickly reorder or add your saved items into the shopping cart</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-orange-600 transition"
          >
            <FiShoppingCart size={13} /> Add All to Cart
          </button>
          <button
            type="button"
            onClick={() => dispatch(clearWishlist())}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-rose-600 text-xs font-semibold hover:bg-rose-50 transition"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-slate-200/80 overflow-hidden hover:shadow-md transition flex flex-col">
            <Link to={`/product/${item.id}`} className="block relative bg-slate-100">
              <img src={item.image} alt={item.title} className="w-full h-40 sm:h-48 object-cover" />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  dispatch(removeFromWishlist(item.id))
                }}
                className="absolute top-2.5 right-2.5 bg-white/95 rounded-full p-2 shadow-sm border border-slate-200 hover:bg-rose-50 text-rose-600 transition"
                aria-label="Remove from wishlist"
              >
                <FiTrash2 size={14} />
              </button>
            </Link>

            <div className="p-3 sm:p-3.5 flex-1 flex flex-col">
              <Link to={`/product/${item.id}`} className="flex-1">
                <h3 className="text-xs sm:text-[13px] font-semibold text-slate-900 line-clamp-2 min-h-[2.2rem]">
                  {item.title}
                </h3>
              </Link>
              <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                <span className="text-slate-900 font-extrabold text-sm tabular-nums">{formatCurrency(item.price)}</span>
                {item.oldPrice && (
                  <span className="text-slate-400 text-[11px] line-through tabular-nums">{formatCurrency(item.oldPrice)}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleAddToCart(item)}
                className="mt-3 w-full flex items-center justify-center gap-1.5 bg-slate-900 text-white text-xs font-semibold py-2 rounded-lg hover:bg-orange-600 transition"
              >
                <FiShoppingCart size={13} />
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Wishlist
