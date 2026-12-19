import { FiArrowUpRight, FiArrowDownRight } from 'react-icons/fi'
import { Sparkline } from './Charts'

function KpiCard({
  label,
  value,
  subtext,
  delta,
  deltaPositive = true,
  icon: Icon,
  accent = 'orange',
  sparkData,
  onClick,
}) {
  const accents = {
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', stroke: '#ea580c' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', stroke: '#059669' },
    sky: { bg: 'bg-sky-50', text: 'text-sky-600', stroke: '#0284c7' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', stroke: '#4f46e5' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', stroke: '#d97706' },
    rose: { bg: 'bg-rose-50', text: 'text-rose-600', stroke: '#e11d48' },
  }
  const tone = accents[accent] || accents.orange
  const Wrapper = onClick ? 'button' : 'div'

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left w-full bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition ${
        onClick ? 'hover:border-slate-300 hover:shadow-md' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${tone.bg} ${tone.text}`}>
            <Icon size={16} />
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums truncate">
            {value}
          </p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {delta !== undefined && (
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md ${
                  deltaPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}
              >
                {deltaPositive ? <FiArrowUpRight size={12} /> : <FiArrowDownRight size={12} />}
                {delta}
              </span>
            )}
            {subtext && <span className="text-[11px] text-slate-400 truncate">{subtext}</span>}
          </div>
        </div>

        {sparkData && sparkData.length > 1 && (
          <div className="hidden sm:block shrink-0">
            <Sparkline data={sparkData} color={tone.stroke} />
          </div>
        )}
      </div>
    </Wrapper>
  )
}

export default KpiCard
