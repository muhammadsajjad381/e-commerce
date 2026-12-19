import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiSave, FiDownload, FiRotateCcw } from 'react-icons/fi'
import { updateSettings, resetSettings } from '../../store/settingsSlice'
import { resetProducts } from '../../store/productSlice'
import { resetOrders } from '../../store/orderSlice'
import { resetAuditLogs, logActivity } from '../../store/auditSlice'
import { addToast } from '../../store/uiSlice'
import { ConfirmDialog } from '../../components/erp/Modal'
import { exportJsonBackup } from '../../utils/csv'

function AdminSettings() {
  const settings = useSelector((state) => state.settings)
  const products = useSelector((state) => state.products.items)
  const orders = useSelector((state) => state.orders.items)
  const auditLogs = useSelector((state) => state.audit.logs)
  const user = useSelector((state) => state.auth.user)
  const dispatch = useDispatch()

  const [form, setForm] = useState({
    storeName: settings.storeName,
    shippingFee: settings.shippingFee,
    freeShippingFrom: settings.freeShippingFrom,
    taxRate: settings.taxRate,
    commissionRatePct: Math.round((settings.commissionRate ?? 0.1) * 100),
    lowStockThreshold: settings.lowStockThreshold,
    supportEmail: settings.supportEmail,
    supportPhone: settings.supportPhone,
    hqAddress: settings.hqAddress,
  })
  const [confirmReset, setConfirmReset] = useState(false)

  const handleSave = (e) => {
    e.preventDefault()
    dispatch(
      updateSettings({
        storeName: form.storeName,
        shippingFee: Number(form.shippingFee) || 0,
        freeShippingFrom: Number(form.freeShippingFrom) || 0,
        taxRate: Math.max(0, Math.min(35, Number(form.taxRate) || 0)),
        commissionRate: Math.max(0, Math.min(50, Number(form.commissionRatePct) || 0)) / 100,
        lowStockThreshold: Math.max(1, Number(form.lowStockThreshold) || 5),
        supportEmail: form.supportEmail,
        supportPhone: form.supportPhone,
        hqAddress: form.hqAddress,
      })
    )
    dispatch(
      logActivity({
        actor: user?.name || 'Admin',
        role: user?.role || 'admin',
        module: 'System',
        action: 'ERP Settings Updated',
        details: `Shipping Rs. ${form.shippingFee}, Free from Rs. ${form.freeShippingFrom}, Tax ${form.taxRate}%, Fee ${form.commissionRatePct}%`,
        severity: 'info',
      })
    )
    dispatch(addToast({ title: 'Settings Saved', message: 'ERP policies updated across storefront & console.', type: 'success' }))
  }

  const handleBackup = () => {
    exportJsonBackup(`markethub-erp-backup-${new Date().toISOString().slice(0, 10)}`, {
      exportedAt: new Date().toISOString(),
      settings,
      products,
      orders,
      auditLogs,
    })
    dispatch(addToast({ title: 'JSON Backup Downloaded', type: 'info' }))
  }

  const handleResetDemo = () => {
    dispatch(resetProducts())
    dispatch(resetOrders())
    dispatch(resetAuditLogs())
    dispatch(resetSettings())
    dispatch(addToast({ title: 'Demo Data Restored', message: 'Catalog, orders, and ledger reset to initial seed state.', type: 'success' }))
  }

  const inputCls =
    'w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:bg-white focus:border-orange-500 transition'

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form
        onSubmit={handleSave}
        className="lg:col-span-8 bg-white border border-slate-200/80 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col gap-5"
      >
        <div>
          <h2 className="text-sm font-bold text-slate-900">Commerce & ERP Policies</h2>
          <p className="text-xs text-slate-500 mt-0.5">Changes immediately reflect across Cart, Checkout, Invoices, and Vendor Payouts.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="sm:col-span-2">
            <label className="block font-medium text-slate-700 mb-1">Organization / Storefront Name</label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Standard Shipping Fee (Rs.)</label>
            <input
              type="number"
              min="0"
              value={form.shippingFee}
              onChange={(e) => setForm({ ...form, shippingFee: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Free Shipping Threshold (Rs.)</label>
            <input
              type="number"
              min="0"
              value={form.freeShippingFrom}
              onChange={(e) => setForm({ ...form, freeShippingFrom: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Checkout Tax / GST Rate (%)</label>
            <input
              type="number"
              min="0"
              max="35"
              step="0.5"
              value={form.taxRate}
              onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Vendor Commission Rate (%)</label>
            <input
              type="number"
              min="0"
              max="50"
              value={form.commissionRatePct}
              onChange={(e) => setForm({ ...form, commissionRatePct: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Default Low-Stock Alert Threshold</label>
            <input
              type="number"
              min="1"
              value={form.lowStockThreshold}
              onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Support Phone</label>
            <input
              type="text"
              value={form.supportPhone}
              onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Support Email</label>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Invoice HQ Address</label>
            <input
              type="text"
              value={form.hqAddress}
              onChange={(e) => setForm({ ...form, hqAddress: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-orange-700 transition"
          >
            <FiSave size={15} />
            Save ERP Configuration
          </button>
        </div>
      </form>

      <div className="lg:col-span-4 flex flex-col gap-4">
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Data Backup & Snapshot</h3>
          <p className="text-xs text-slate-500 mb-4">Export all catalog SKUs, orders, audit events, and settings as structured JSON.</p>
          <button
            type="button"
            onClick={handleBackup}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition"
          >
            <FiDownload size={14} /> Download JSON Backup
          </button>
        </div>

        <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-rose-900 mb-1">Reset Demo Dataset</h3>
          <p className="text-xs text-rose-700/80 mb-4">Restore initial seeded SKUs, orders, invoices, audit logs, and default ERP settings.</p>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-rose-300 text-rose-700 text-xs font-semibold rounded-xl hover:bg-rose-100 transition"
          >
            <FiRotateCcw size={14} /> Restore Default Seed Data
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Restore Default Demo Data?"
        message="This will overwrite any custom local changes to products, orders, audit logs, and ERP settings with fresh sample data."
        confirmLabel="Restore Seed Data"
        onConfirm={handleResetDemo}
      />
    </div>
  )
}

export default AdminSettings
