import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { FiMail, FiLock, FiEye, FiEyeOff, FiShield, FiLayers, FiUser, FiCheckCircle } from 'react-icons/fi'
import { loginUser, switchRole } from '../store/authSlice'
import { logActivity } from '../store/auditSlice'
import { addToast } from '../store/uiSlice'
import { DEMO_USERS } from '../config/erp'

function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleDemoLogin = (role) => {
    const preset = DEMO_USERS[role]
    dispatch(switchRole(role))
    dispatch(
      logActivity({
        actor: preset.name,
        role,
        module: 'Auth',
        action: 'Demo Sign In',
        details: `Authenticated as ${role.toUpperCase()} (${preset.email})`,
        severity: 'info',
      })
    )
    dispatch(addToast({ title: `Welcome back, ${preset.name}`, message: `Signed in with ${role.toUpperCase()} access.`, type: 'success' }))
    if (role === 'admin') navigate('/admin')
    else if (role === 'seller') navigate('/seller/dashboard')
    else navigate('/')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!formData.email || !formData.password) {
      setError('Please enter both email and password.')
      return
    }
    const inferredRole = formData.email.includes('admin')
      ? 'admin'
      : formData.email.includes('seller') || formData.email.includes('store')
      ? 'seller'
      : 'buyer'
    const nameFromEmail = formData.email.split('@')[0].replace(/[._-]/g, ' ')
    const formattedName = nameFromEmail.replace(/\b\w/g, (c) => c.toUpperCase())
    dispatch(
      loginUser({
        id: `usr-${Date.now()}`,
        name: formattedName,
        email: formData.email.trim(),
        role: inferredRole,
        department: inferredRole === 'admin' ? 'Operations' : inferredRole === 'seller' ? 'Vendor' : 'Customer',
      })
    )
    dispatch(addToast({ title: 'Signed in successfully', message: `Welcome ${formattedName}`, type: 'success' }))
    if (inferredRole === 'admin') navigate('/admin')
    else if (inferredRole === 'seller') navigate('/seller/dashboard')
    else navigate('/')
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-lg shadow-slate-900/5">
        {/* Left Branding Panel */}
        <div className="lg:col-span-5 bg-slate-950 text-white p-7 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none absolute -bottom-20 -right-20 w-64 h-64 bg-orange-600/25 rounded-full blur-3xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-orange-600 text-white font-extrabold flex items-center justify-center text-sm">M</div>
              <span className="text-lg font-extrabold tracking-tight">Market<span className="text-orange-500">Hub</span></span>
            </div>
            <h2 className="text-2xl font-extrabold leading-tight">
              Unified Commerce & Enterprise ERP Access
            </h2>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              Sign in to manage orders, vendor catalogs, stock adjustments, financial ledgers, and
              commercial tax invoices with role-based access control.
            </p>
            <ul className="mt-6 flex flex-col gap-2.5 text-xs text-slate-300">
              {['RBAC Workspace Switching', 'Real-time Inventory & SKU Control', 'Audit Logs & Invoice Center'].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <FiCheckCircle size={14} className="text-orange-400" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative z-10 text-[11px] text-slate-500 mt-8">© {new Date().getFullYear()} MarketHub Enterprise</p>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">Sign in to your account</h1>
          <p className="text-xs text-slate-500 mb-6">Use your credentials or launch an instant role demo below.</p>

          {/* Instant Demo Role Access */}
          <div className="mb-6">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-2">
              One-Click Role Demo Access
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { role: 'admin', label: 'Admin ERP', icon: FiShield },
                { role: 'seller', label: 'Seller', icon: FiLayers },
                { role: 'buyer', label: 'Buyer', icon: FiUser },
              ].map((d) => {
                const Icon = d.icon
                return (
                  <button
                    key={d.role}
                    type="button"
                    onClick={() => handleDemoLogin(d.role)}
                    className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-orange-50 hover:border-orange-300 hover:text-orange-700 text-xs font-semibold text-slate-700 transition"
                  >
                    <Icon size={13} />
                    {d.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="relative flex py-2 items-center mb-4">
            <div className="flex-grow border-t border-slate-200" />
            <span className="shrink mx-3 text-[11px] text-slate-400 font-medium">or sign in with email</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs px-3.5 py-2.5 rounded-xl mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Email Address</label>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:bg-white focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-500/10">
                <FiMail size={15} className="text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  className="w-full outline-none text-sm bg-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:bg-white focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-500/10">
                <FiLock size={15} className="text-slate-400 mr-2.5 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full outline-none text-sm bg-transparent"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-700">
                  {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-1 w-full bg-orange-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-orange-700 transition shadow-sm"
            >
              Sign In
            </button>
          </form>

          <p className="text-center text-xs text-slate-500 mt-6">
            New to MarketHub?{' '}
            <Link to="/register" className="text-orange-600 font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
