import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiPlus, FiMinus, FiRefreshCw } from 'react-icons/fi'
import { Modal } from './Modal'
import { StockBadge } from './StatusBadge'
import { adjustStock } from '../../store/productSlice'
import { logActivity } from '../../store/auditSlice'
import { addToast } from '../../store/uiSlice'

function StockAdjustModal({ product, open, onClose }) {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const [mode, setMode] = useState('add')
  const [value, setValue] = useState('10')
  const [reason, setReason] = useState('Restock from supplier')

  const resetForm = () => {
    setMode('add')
    setValue('10')
    setReason('Restock from supplier')
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  if (!product) return null

  const numeric = Math.max(0, Number(value) || 0)
  const previewStock =
    mode === 'add'
      ? product.stock + numeric
      : mode === 'subtract'
      ? Math.max(0, product.stock - numeric)
      : numeric

  const handleSave = (e) => {
    e.preventDefault()
    dispatch(adjustStock({ id: product.id, mode, value: numeric }))
    dispatch(
      logActivity({
        actor: user?.name || 'Operations',
        role: user?.role || 'admin',
        module: 'Inventory',
        action: 'Stock Adjusted',
        details: `${product.sku} changed from ${product.stock} → ${previewStock} units (${reason})`,
        severity: previewStock === 0 ? 'danger' : previewStock <= (product.reorderPoint || 5) ? 'warning' : 'info',
      })
    )
    dispatch(
      addToast({
        title: 'Stock Updated',
        message: `${product.sku} now has ${previewStock} units in stock.`,
        type: 'success',
      })
    )
    handleClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="sm"
      title="Adjust Inventory Stock"
      subtitle={`${product.sku} · ${product.warehouseBin || 'WH-LHR-A1'}`}
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="stock-adjust-form"
            className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 rounded-lg hover:bg-orange-700 transition"
          >
            Apply Adjustment
          </button>
        </>
      }
    >
      <form id="stock-adjust-form" onSubmit={handleSave} className="flex flex-col gap-4">
        <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
          <img src={product.image} alt={product.title} className="w-12 h-12 rounded-lg object-cover border border-slate-200" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 truncate">{product.title}</p>
            <div className="mt-1 flex items-center gap-2">
              <StockBadge stock={product.stock} reorderPoint={product.reorderPoint} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'add', label: 'Add (+)', icon: FiPlus },
            { id: 'subtract', label: 'Deduct (−)', icon: FiMinus },
            { id: 'set', label: 'Set Exact', icon: FiRefreshCw },
          ].map((opt) => {
            const Icon = opt.icon
            const active = mode === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-medium transition ${
                  active
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon size={13} />
                {opt.label}
              </button>
            )
          })}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Quantity (units)</label>
          <input
            type="number"
            min="0"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full px-3 py-2 text-sm tabular-nums border border-slate-200 rounded-lg outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Adjustment Reason (Audit Log)</label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-orange-500"
          >
            <option>Restock from supplier</option>
            <option>Warehouse cycle count reconciliation</option>
            <option>Damaged / expired write-off</option>
            <option>Customer return restocked</option>
            <option>Manual ERP override</option>
          </select>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 text-white text-xs">
          <span className="text-slate-300">Resulting On-Hand Stock</span>
          <span className="font-bold text-sm tabular-nums">
            {product.stock} → <span className="text-orange-400">{previewStock} units</span>
          </span>
        </div>
      </form>
    </Modal>
  )
}

export default StockAdjustModal
