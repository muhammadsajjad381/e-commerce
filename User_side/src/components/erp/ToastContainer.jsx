import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiCheckCircle, FiInfo, FiAlertTriangle, FiAlertCircle, FiX } from 'react-icons/fi'
import { removeToast } from '../../store/uiSlice'

const toastMeta = {
  success: { icon: FiCheckCircle, border: 'border-emerald-200', iconCls: 'text-emerald-600 bg-emerald-50' },
  info: { icon: FiInfo, border: 'border-sky-200', iconCls: 'text-sky-600 bg-sky-50' },
  warning: { icon: FiAlertTriangle, border: 'border-amber-200', iconCls: 'text-amber-600 bg-amber-50' },
  error: { icon: FiAlertCircle, border: 'border-rose-200', iconCls: 'text-rose-600 bg-rose-50' },
}

function ToastItem({ toast }) {
  const dispatch = useDispatch()
  const meta = toastMeta[toast.type] || toastMeta.info
  const Icon = meta.icon

  useEffect(() => {
    const timer = setTimeout(() => dispatch(removeToast(toast.id)), toast.duration || 3200)
    return () => clearTimeout(timer)
  }, [dispatch, toast.id, toast.duration])

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 w-80 max-w-[calc(100vw-2rem)] bg-white border ${meta.border} rounded-xl shadow-xl shadow-slate-900/10 p-3 animate-toast-in`}
    >
      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${meta.iconCls}`}>
        <Icon size={15} />
      </div>
      <div className="flex-1 min-w-0 pt-0.5">
        <p className="text-xs font-semibold text-slate-900">{toast.title}</p>
        {toast.message && <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{toast.message}</p>}
      </div>
      <button
        onClick={() => dispatch(removeToast(toast.id))}
        className="text-slate-400 hover:text-slate-700 p-0.5"
        aria-label="Dismiss notification"
      >
        <FiX size={14} />
      </button>
    </div>
  )
}

function ToastContainer() {
  const toasts = useSelector((state) => state.ui.toasts)
  if (!toasts.length) return null

  return (
    <div className="fixed bottom-4 right-4 z-[120] flex flex-col gap-2 pointer-events-none no-print">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}

export default ToastContainer
