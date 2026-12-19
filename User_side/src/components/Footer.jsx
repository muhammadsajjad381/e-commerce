import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { FiMail, FiPhone, FiMapPin, FiShield, FiTruck, FiRefreshCw, FiHeadphones, FiSend } from 'react-icons/fi'
import { addToast } from '../store/uiSlice'

function Footer() {
  const [email, setEmail] = useState('')
  const dispatch = useDispatch()

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      dispatch(addToast({ title: 'Enter a valid email address', type: 'warning' }))
      return
    }
    dispatch(addToast({ title: 'Subscribed to MarketHub Updates', message: `${email} added to newsletter.`, type: 'success' }))
    setEmail('')
  }

  return (
    <footer className="bg-slate-950 text-slate-300 mt-14 border-t border-slate-800">
      {/* Enterprise Trust Strip */}
      <div className="border-b border-slate-800/80 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: FiTruck, title: 'Nationwide Logistics', desc: 'Fast tracked dispatch via TCS & Leopards' },
            { icon: FiShield, title: 'Verified Enterprise Sellers', desc: 'Quality-inspected SKUs & authentic warranty' },
            { icon: FiRefreshCw, title: '7-Day Easy Returns', desc: 'Hassle-free refunds & instant replacements' },
            { icon: FiHeadphones, title: '24/7 Operations Support', desc: 'Dedicated account & order resolution team' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-orange-600/15 text-orange-400 flex items-center justify-center shrink-0">
                  <Icon size={17} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{item.title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{item.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-orange-600 text-white font-extrabold flex items-center justify-center text-sm">
                M
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Market<span className="text-orange-500">Hub</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mb-4">
              Enterprise-grade B2C & B2B commerce marketplace powered by integrated ERP inventory,
              order fulfillment, invoicing, vendor analytics, and audit controls.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Work email for deals & updates"
                className="flex-1 min-w-0 px-3 py-2 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white placeholder:text-slate-500 outline-none focus:border-orange-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-orange-600 text-white text-xs font-semibold rounded-lg hover:bg-orange-700 transition shrink-0"
              >
                <FiSend size={12} />
                Join
              </button>
            </form>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Marketplace</h3>
            <ul className="flex flex-col gap-2 text-xs text-slate-400">
              <li><Link to="/" className="hover:text-orange-400 transition">Home</Link></li>
              <li><Link to="/category/electronics" className="hover:text-orange-400 transition">Electronics</Link></li>
              <li><Link to="/category/fashion" className="hover:text-orange-400 transition">Fashion</Link></li>
              <li><Link to="/category/home-living" className="hover:text-orange-400 transition">Home & Living</Link></li>
              <li><Link to="/wishlist" className="hover:text-orange-400 transition">Saved Wishlist</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">ERP & Portals</h3>
            <ul className="flex flex-col gap-2 text-xs text-slate-400">
              <li><Link to="/admin" className="hover:text-orange-400 transition">Admin ERP Console</Link></li>
              <li><Link to="/seller/dashboard" className="hover:text-orange-400 transition">Seller Dashboard</Link></li>
              <li><Link to="/seller/products/new" className="hover:text-orange-400 transition">Add New SKU</Link></li>
              <li><Link to="/orders" className="hover:text-orange-400 transition">Track Orders & Invoices</Link></li>
              <li><Link to="/login" className="hover:text-orange-400 transition">Account Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Operations HQ</h3>
            <ul className="flex flex-col gap-2.5 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <FiMapPin size={14} className="mt-0.5 shrink-0 text-orange-500" />
                <span>Lahore, Punjab, Pakistan</span>
              </li>
              <li className="flex items-center gap-2">
                <FiPhone size={14} className="shrink-0 text-orange-500" />
                <span>+92 303 2681310</span>
              </li>
              <li className="flex items-center gap-2">
                <FiMail size={14} className="shrink-0 text-orange-500" />
                <span className="break-all">muhammadsajjad1328@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} MarketHub Enterprise Suite. All rights reserved.</p>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {['COD', 'JazzCash', 'Easypaisa', 'VISA / Mastercard'].map((m) => (
              <span key={m} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 font-medium">
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
