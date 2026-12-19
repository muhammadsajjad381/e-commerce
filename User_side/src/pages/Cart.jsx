import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  FiTrash2,
  FiMinus,
  FiPlus,
  FiShoppingCart,
  FiTag,
  FiTruck,
  FiArrowRight,
  FiHeart,
  FiX,
} from 'react-icons/fi'
import { removeFromCart, updateQty, applyPromo, clearCart } from '../store/cartSlice'
import { toggleWishlist } from '../store/wishlistSlice'
import { addToast } from '../store/uiSlice'
import { PROMO_CODES } from '../config/erp'
import { formatCurrency } from '../utils/format'

function Cart() {
  const { items, promoCode } = useSelector((state) => state.cart)
  const settings = useSelector((state) => state.settings)
  const dispatch = useDispatch()
  const [promoInput, setPromoInput] = useState('')
  const [promoError, setPromoError] = useState('')

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const activePromo = promoCode ? PROMO_CODES[promoCode] : null

  const discount =
    activePromo && activePromo.type === 'percent' && subtotal >= activePromo.minSubtotal
      ? Math.round((subtotal * activePromo.value) / 100)
      : 0

  const freeFrom = settings.freeShippingFrom ?? 2000
  const baseShippingFee = settings.shippingFee ?? 150
  const hasFreeShipPromo = activePromo && activePromo.type === 'shipping'
  const shipping = subtotal === 0 || subtotal >= freeFrom || hasFreeShipPromo ? 0 : baseShippingFee
  const tax = Math.round(((subtotal - discount) * (settings.taxRate || 0)) / 100)
  const total = Math.max(0, subtotal - discount + shipping + tax)

  const shipProgress = Math.min(100, Math.round((subtotal / Math.max(freeFrom, 1)) * 100))
  const remainingForFree = Math.max(0, freeFrom - subtotal)

  const handleApplyPromo = (e) => {
    e.preventDefault()
    setPromoError('')
    const code = promoInput.trim().toUpperCase()
    const match = PROMO_CODES[code]
    if (!match) {
      setPromoError('Invalid promo code. Try WELCOME10, BULK15, or FREESHIP.')
      return
    }
    if (subtotal < match.minSubtotal) {
      setPromoError(`Minimum cart value of ${formatCurrency(match.minSubtotal)} required for ${code}.`)
      return
    }
    dispatch(applyPromo(code))
    setPromoInput('')
    dispatch(addToast({ title: `Promo ${code} Applied`, message: match.label, type: 'success' }))
  }

  const handleMoveToWishlist = (item) => {
    dispatch(toggleWishlist(item))
    dispatch(removeFromCart(item.id))
    dispatch(addToast({ title: 'Moved to Wishlist', message: item.title, type: 'info' }))
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 sm:p-14 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <FiShoppingCart size={28} />
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 mb-1">Your cart is empty</h1>
          <p className="text-xs sm:text-sm text-slate-500 mb-6">
            Add SKUs from the marketplace to calculate bulk discounts and proceed to checkout.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold hover:bg-orange-700 transition"
          >
            Continue Shopping
            <FiArrowRight size={14} />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-7">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-slate-900">
            Shopping Cart <span className="text-slate-400 font-medium text-base tabular-nums">({items.length})</span>
          </h1>
          <p className="text-xs text-slate-500">Review quantities, apply promo codes, and estimate total cost</p>
        </div>
        <button
          type="button"
          onClick={() => {
            dispatch(clearCart())
            dispatch(addToast({ title: 'Cart Cleared', type: 'info' }))
          }}
          className="text-xs font-semibold text-rose-600 hover:underline"
        >
          Clear cart
        </button>
      </div>

      {/* Free Shipping Progress Bar */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-4 mb-5 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700 shrink-0">
          <FiTruck size={16} className={remainingForFree === 0 ? 'text-emerald-600' : 'text-orange-600'} />
          {remainingForFree === 0 || hasFreeShipPromo ? (
            <span className="text-emerald-700 font-semibold">You unlocked FREE nationwide shipping!</span>
          ) : (
            <span>
              Add <strong className="tabular-nums text-slate-900">{formatCurrency(remainingForFree)}</strong> more for free shipping
            </span>
          )}
        </div>
        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              remainingForFree === 0 || hasFreeShipPromo ? 'bg-emerald-500' : 'bg-orange-500'
            }`}
            style={{ width: `${hasFreeShipPromo ? 100 : shipProgress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Items List */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex gap-3 sm:gap-4 bg-white border border-slate-200/80 rounded-xl p-3.5 sm:p-4 hover:border-slate-300 transition"
            >
              <Link to={`/product/${item.id}`} className="shrink-0">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl border border-slate-200"
                />
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {item.sku && <span className="font-mono text-[10px] text-slate-400">{item.sku}</span>}
                    <Link to={`/product/${item.id}`}>
                      <h3 className="text-xs sm:text-sm font-semibold text-slate-900 hover:text-orange-600 line-clamp-2">
                        {item.title}
                      </h3>
                    </Link>
                    {item.seller && <p className="text-[11px] text-slate-400 mt-0.5">Vendor: {item.seller}</p>}
                  </div>
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 shrink-0 tabular-nums">
                    {formatCurrency(item.price * item.qty)}
                  </p>
                </div>

                <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                      <button
                        type="button"
                        onClick={() => dispatch(updateQty({ id: item.id, qty: Math.max(1, item.qty - 1) }))}
                        className="p-1.5 sm:p-2 hover:bg-slate-200/70 rounded-l-lg text-slate-600"
                      >
                        <FiMinus size={12} />
                      </button>
                      <span className="px-3 text-xs font-bold tabular-nums">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => dispatch(updateQty({ id: item.id, qty: item.qty + 1 }))}
                        className="p-1.5 sm:p-2 hover:bg-slate-200/70 rounded-r-lg text-slate-600"
                      >
                        <FiPlus size={12} />
                      </button>
                    </div>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {formatCurrency(item.price)} / unit
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => handleMoveToWishlist(item)}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-orange-600 font-medium"
                    >
                      <FiHeart size={13} /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => dispatch(removeFromCart(item.id))}
                      className="inline-flex items-center gap-1 text-rose-600 hover:underline font-medium"
                    >
                      <FiTrash2 size={13} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4 h-fit lg:sticky lg:top-32 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <h2 className="text-sm font-bold text-slate-900 mb-4">Order Summary</h2>

          {/* Promo Input */}
          <form onSubmit={handleApplyPromo} className="mb-4">
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Promo / Enterprise Code
            </label>
            {activePromo ? (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                  <FiTag size={13} />
                  <span className="font-mono">{activePromo.code}</span>
                </div>
                <button
                  type="button"
                  onClick={() => dispatch(applyPromo(null))}
                  className="text-emerald-700 hover:text-emerald-900"
                  aria-label="Remove promo code"
                >
                  <FiX size={14} />
                </button>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value)
                      setPromoError('')
                    }}
                    placeholder="WELCOME10 / BULK15"
                    className="flex-1 min-w-0 px-3 py-2 text-xs font-mono uppercase bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-orange-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition shrink-0"
                  >
                    Apply
                  </button>
                </div>
                {promoError && <p className="text-[11px] text-rose-600 mt-1.5">{promoError}</p>}
              </>
            )}
          </form>

          <div className="border-t border-slate-100 pt-4 flex flex-col gap-2 text-xs sm:text-sm tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Discount ({activePromo.code})</span>
                <span>− {formatCurrency(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className={shipping === 0 ? 'text-emerald-700 font-semibold' : ''}>
                {shipping === 0 ? 'Free' : formatCurrency(shipping)}
              </span>
            </div>
            {tax > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax ({settings.taxRate}%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
            )}
            <div className="border-t border-slate-200 pt-3 mt-1 flex justify-between text-base font-extrabold text-slate-900">
              <span>Total</span>
              <span className="text-orange-600">{formatCurrency(total)}</span>
            </div>
          </div>

          <Link
            to="/checkout"
            className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-orange-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-orange-700 transition shadow-sm"
          >
            Proceed to Checkout
            <FiArrowRight size={15} />
          </Link>
          <Link
            to="/"
            className="block text-center text-xs text-slate-500 hover:text-orange-600 font-medium mt-3"
          >
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Cart
