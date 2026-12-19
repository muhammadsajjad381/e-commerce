import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  FiTruck,
  FiCreditCard,
  FiSmartphone,
  FiDollarSign,
  FiCheck,
  FiShield,
  FiArrowRight,
  FiArrowLeft,
} from 'react-icons/fi'
import { clearCart } from '../store/cartSlice'
import { placeOrder } from '../store/orderSlice'
import { deductStockBulk } from '../store/productSlice'
import { logActivity } from '../store/auditSlice'
import { addToast } from '../store/uiSlice'
import { PAKISTAN_CITIES, PROMO_CODES } from '../config/erp'
import { formatCurrency } from '../utils/format'

const paymentMethods = [
  { id: 'cod', label: 'Cash on Delivery', desc: 'Pay in cash upon verified delivery', icon: FiDollarSign },
  { id: 'jazzcash', label: 'JazzCash Wallet', desc: 'Instant mobile wallet transfer', icon: FiSmartphone },
  { id: 'easypaisa', label: 'Easypaisa Wallet', desc: 'Instant mobile wallet transfer', icon: FiSmartphone },
  { id: 'card', label: 'Debit / Credit Card', desc: 'Visa / Mastercard corporate & personal', icon: FiCreditCard },
]

const steps = [
  { num: 1, label: 'Shipping' },
  { num: 2, label: 'Payment' },
  { num: 3, label: 'Confirm' },
]

function Checkout() {
  const { items, promoCode } = useSelector((state) => state.cart)
  const settings = useSelector((state) => state.settings)
  const user = useSelector((state) => state.auth.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [orderPlaced, setOrderPlaced] = useState(false)

  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || 'Lahore',
    address: user?.address || '',
    notes: '',
  })
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [errors, setErrors] = useState({})

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const activePromo = promoCode ? PROMO_CODES[promoCode] : null
  const discount =
    activePromo && activePromo.type === 'percent' && subtotal >= activePromo.minSubtotal
      ? Math.round((subtotal * activePromo.value) / 100)
      : 0
  const freeFrom = settings.freeShippingFrom ?? 2000
  const baseShipping = settings.shippingFee ?? 150
  const shipping =
    subtotal === 0 || subtotal >= freeFrom || activePromo?.type === 'shipping' ? 0 : baseShipping
  const tax = Math.round(((subtotal - discount) * (settings.taxRate || 0)) / 100)
  const total = Math.max(0, subtotal - discount + shipping + tax)

  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-10">
          <p className="text-slate-700 font-semibold mb-2">Your cart is empty</p>
          <p className="text-xs text-slate-500 mb-5">Add items to your cart before checking out.</p>
          <Link
            to="/"
            className="inline-block bg-orange-600 text-white px-5 py-2.5 rounded-xl text-xs font-semibold hover:bg-orange-700 transition"
          >
            Browse Marketplace
          </Link>
        </div>
      </div>
    )
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' })
  }

  const validateShipping = () => {
    const newErrors = {}
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required'
    const phone = formData.phone.replace(/[\s-]/g, '')
    if (!phone) newErrors.phone = 'Phone number is required'
    else if (!/^03\d{9}$/.test(phone)) newErrors.phone = 'Enter valid Pakistani mobile (03XXXXXXXXX)'
    if (!formData.city.trim()) newErrors.city = 'City is required'
    if (formData.address.trim().length < 10) newErrors.address = 'Enter full street address (min 10 chars)'
    return newErrors
  }

  const nextStep = () => {
    if (step === 1) {
      const errs = validateShipping()
      if (Object.keys(errs).length > 0) {
        setErrors(errs)
        return
      }
    }
    setStep((s) => Math.min(3, s + 1))
  }

  const handlePlaceOrder = () => {
    const errs = validateShipping()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      setStep(1)
      return
    }

    const seq = String(Date.now()).slice(-4)
    const order = {
      id: `ORD-2026-${seq}`,
      invoiceNumber: `INV-MH-${seq}`,
      date: new Date().toISOString(),
      items,
      shippingAddress: {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        address: formData.address.trim(),
        notes: formData.notes.trim(),
      },
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      subtotal,
      discount,
      tax,
      shipping,
      total,
      promoCode: activePromo?.code || null,
      status: 'processing',
      statusHistory: [{ status: 'processing', at: new Date().toISOString(), by: formData.fullName.trim() }],
    }

    setOrderPlaced(true)
    dispatch(placeOrder(order))
    dispatch(deductStockBulk(items.map((i) => ({ id: i.id, qty: i.qty }))))
    dispatch(
      logActivity({
        actor: formData.fullName.trim(),
        role: user?.role || 'buyer',
        module: 'Orders',
        action: 'Order Placed',
        details: `${order.id} placed via ${paymentMethod.toUpperCase()} (${formatCurrency(total)})`,
        severity: 'success',
      })
    )
    dispatch(clearCart())
    dispatch(addToast({ title: 'Order Confirmed!', message: `${order.id} created & stock allocated.`, type: 'success' }))
    navigate('/order-success')
  }

  const inputClass = (field) =>
    `w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition ${
      errors[field] ? 'border-rose-400' : 'border-slate-200'
    }`

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-slate-900">Enterprise Checkout</h1>
          <p className="text-xs text-slate-500">Inventory is reserved & commercial invoice generated automatically</p>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-2">
          {steps.map((s, idx) => {
            const done = step > s.num
            const active = step === s.num
            return (
              <div key={s.num} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => (s.num < step ? setStep(s.num) : null)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    active
                      ? 'bg-slate-900 text-white'
                      : done
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-white border border-slate-200 text-slate-400'
                  }`}
                >
                  <span className="tabular-nums">{done ? <FiCheck size={12} /> : s.num}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
                {idx < steps.length - 1 && <span className="w-5 h-px bg-slate-300" />}
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 flex flex-col gap-5">
          {step === 1 && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs animate-fade-in">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-5">
                <FiTruck size={17} className="text-orange-600" />
                Step 1 — Shipping & Billing Destination
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Receiver full name"
                    className={inputClass('fullName')}
                  />
                  {errors.fullName && <p className="text-rose-600 text-[11px] mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="03XX-XXXXXXX"
                    className={inputClass('phone')}
                  />
                  {errors.phone && <p className="text-rose-600 text-[11px] mt-1">{errors.phone}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">City</label>
                  <input
                    list="pk-cities"
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Select or type city"
                    className={inputClass('city')}
                  />
                  <datalist id="pk-cities">
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                  {errors.city && <p className="text-rose-600 text-[11px] mt-1">{errors.city}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Complete Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows={3}
                    placeholder="House / Office number, Street, Block / Sector"
                    className={inputClass('address')}
                  />
                  {errors.address && <p className="text-rose-600 text-[11px] mt-1">{errors.address}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Delivery Instructions <span className="text-slate-400">(optional)</span>
                  </label>
                  <input
                    type="text"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="e.g. Deliver between 9 AM – 5 PM"
                    className={inputClass('notes')}
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-orange-600 transition"
                >
                  Continue to Payment
                  <FiArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs animate-fade-in">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-5">
                <FiCreditCard size={17} className="text-orange-600" />
                Step 2 — Select Payment Method
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon
                  const selected = paymentMethod === method.id
                  return (
                    <label
                      key={method.id}
                      className={`flex items-start gap-3 border-2 rounded-xl p-4 cursor-pointer transition ${
                        selected
                          ? 'border-orange-500 bg-orange-50/50'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={selected}
                        onChange={() => setPaymentMethod(method.id)}
                        className="accent-orange-600 mt-1"
                      />
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${selected ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                        <Icon size={16} />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-slate-900">{method.label}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{method.desc}</p>
                      </div>
                    </label>
                  )
                })}
              </div>

              {paymentMethod !== 'cod' && (
                <div className="mt-4 p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-800">
                  Demo sandbox mode: selecting {paymentMethod.toUpperCase()} simulates an instant verified payment receipt inside the ERP ledger.
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50"
                >
                  <FiArrowLeft size={14} /> Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-orange-600 transition"
                >
                  Review & Confirm
                  <FiArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs animate-fade-in">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-5">
                <FiShield size={17} className="text-emerald-600" />
                Step 3 — Final Review & Place Order
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Shipping To</p>
                  <p className="font-bold text-slate-900">{formData.fullName}</p>
                  <p className="text-slate-600 mt-0.5">{formData.address}, {formData.city}</p>
                  <p className="text-slate-500 mt-0.5">{formData.phone}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Payment Method</p>
                  <p className="font-bold text-slate-900 uppercase">{paymentMethod}</p>
                  <p className="text-slate-500 mt-0.5">Commercial tax invoice auto-generated</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50"
                >
                  <FiArrowLeft size={14} /> Back
                </button>
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  className="inline-flex items-center gap-2 px-7 py-3 bg-orange-600 text-white text-sm font-bold rounded-xl hover:bg-orange-700 transition shadow-lg shadow-orange-600/20"
                >
                  Confirm & Place Order ({formatCurrency(total)})
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Summary Sidebar */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-5 h-fit lg:sticky lg:top-32 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 mb-4">Order Summary ({items.length})</h2>
          <div className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1 mb-4">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3 items-center">
                <img src={item.image} alt={item.title} className="w-11 h-11 object-cover rounded-lg border border-slate-200 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-800 line-clamp-1">{item.title}</p>
                  <p className="text-[11px] text-slate-400 tabular-nums">Qty: {item.qty}</p>
                </div>
                <p className="text-xs font-bold text-slate-900 shrink-0 tabular-nums">
                  {formatCurrency(item.price * item.qty)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-3 flex flex-col gap-2 text-xs tabular-nums">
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
                <span>Tax</span>
                <span>{formatCurrency(tax)}</span>
              </div>
            )}
            <div className="border-t border-slate-200 pt-3 mt-1 flex justify-between text-base font-extrabold text-slate-900">
              <span>Total</span>
              <span className="text-orange-600">{formatCurrency(total)}</span>
            </div>
          </div>

          <Link to="/cart" className="block text-center text-xs text-slate-500 hover:text-orange-600 mt-4 font-medium">
            ← Edit Cart Items
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Checkout
