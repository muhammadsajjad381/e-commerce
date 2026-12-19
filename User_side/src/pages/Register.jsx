import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { FiUser, FiMail, FiLock, FiPhone, FiEye, FiEyeOff, FiShoppingBag } from 'react-icons/fi'
import { loginUser } from '../store/authSlice'
import { logActivity } from '../store/auditSlice'
import { addToast } from '../store/uiSlice'

function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [role, setRole] = useState('buyer')
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    shopName: '',
  })
  const [error, setError] = useState('')

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const pwStrength = (() => {
    const p = formData.password
    if (!p) return 0
    let s = 0
    if (p.length >= 6) s++
    if (/[A-Z]/.test(p) || /[0-9]/.test(p)) s++
    if (p.length >= 10 || /[^A-Za-z0-9]/.test(p)) s++
    return s
  })()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!formData.name || !formData.email || !formData.password) {
      setError('Name, email, and password are required.')
      return
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (role === 'seller' && !formData.shopName.trim()) {
      setError('Business / Shop Name is required for vendor accounts.')
      return
    }

    dispatch(
      loginUser({
        id: `usr-${Date.now()}`,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        role,
        storeName: role === 'seller' ? formData.shopName.trim() : null,
      })
    )
    dispatch(
      logActivity({
        actor: formData.name.trim(),
        role,
        module: 'Auth',
        action: 'Account Registered',
        details: `New ${role} account created (${formData.email.trim()})`,
        severity: 'success',
      })
    )
    dispatch(addToast({ title: 'Account Created!', message: `Welcome to MarketHub, ${formData.name.trim()}.`, type: 'success' }))
    navigate(role === 'seller' ? '/seller/dashboard' : '/')
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8 sm:py-14">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-lg shadow-slate-900/5">
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-orange-600 text-white font-extrabold flex items-center justify-center text-base mx-auto mb-3">
            M
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Create MarketHub Account</h1>
          <p className="text-xs text-slate-500 mt-1">Choose Customer or Verified Vendor workspace access</p>
        </div>

        {/* Role toggle */}
        <div className="grid grid-cols-2 gap-1.5 mb-5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setRole('buyer')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
              role === 'buyer' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            <FiUser size={13} /> Buyer Account
          </button>
          <button
            type="button"
            onClick={() => setRole('seller')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
              role === 'seller' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-500'
            }`}
          >
            <FiShoppingBag size={13} /> Vendor / Seller
          </button>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs px-3.5 py-2.5 rounded-xl mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus-within:bg-white focus-within:border-orange-500">
              <FiUser size={15} className="text-slate-400 mr-2 shrink-0" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="w-full outline-none text-sm bg-transparent"
              />
            </div>
          </div>

          {role === 'seller' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Business / Shop Name *</label>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus-within:bg-white focus-within:border-orange-500">
                <FiShoppingBag size={15} className="text-slate-400 mr-2 shrink-0" />
                <input
                  type="text"
                  name="shopName"
                  value={formData.shopName}
                  onChange={handleChange}
                  placeholder="e.g. Nexus Electronics"
                  className="w-full outline-none text-sm bg-transparent"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus-within:bg-white focus-within:border-orange-500">
                <FiMail size={15} className="text-slate-400 mr-2 shrink-0" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@domain.com"
                  className="w-full outline-none text-sm bg-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus-within:bg-white focus-within:border-orange-500">
                <FiPhone size={15} className="text-slate-400 mr-2 shrink-0" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="03XX-XXXXXXX"
                  className="w-full outline-none text-sm bg-transparent"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Password *</label>
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus-within:bg-white focus-within:border-orange-500">
              <FiLock size={15} className="text-slate-400 mr-2 shrink-0" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 6 characters"
                className="w-full outline-none text-sm bg-transparent"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400">
                {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
              </button>
            </div>
            {formData.password && (
              <div className="flex items-center gap-1.5 mt-1.5">
                {[1, 2, 3].map((lvl) => (
                  <div
                    key={lvl}
                    className={`h-1 flex-1 rounded-full ${
                      pwStrength >= lvl
                        ? pwStrength === 1
                          ? 'bg-rose-500'
                          : pwStrength === 2
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                        : 'bg-slate-200'
                    }`}
                  />
                ))}
                <span className="text-[10px] text-slate-500 font-medium">
                  {pwStrength === 1 ? 'Weak' : pwStrength === 2 ? 'Good' : 'Strong'}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Confirm Password *</label>
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus-within:bg-white focus-within:border-orange-500">
              <FiLock size={15} className="text-slate-400 mr-2 shrink-0" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat password"
                className="w-full outline-none text-sm bg-transparent"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-orange-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-orange-700 transition mt-2 shadow-sm"
          >
            {role === 'seller' ? 'Create Vendor Account' : 'Create Customer Account'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-orange-600 font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register
