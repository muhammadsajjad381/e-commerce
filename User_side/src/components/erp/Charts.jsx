import { useId, useState } from 'react'

export function Sparkline({ data = [], color = '#ea580c', height = 34 }) {
  const gradId = useId()
  if (!data || data.length < 2) return null

  const width = 110
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const pad = 3

  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - pad - ((val - min) / range) * (height - pad * 2)
    return [x, y]
  })

  const linePath = points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ')
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-24 h-8 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path d={linePath} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function RevenueAreaChart({ data = [], height = 250, valuePrefix = 'Rs. ' }) {
  const gradId = useId()
  const [hoverIdx, setHoverIdx] = useState(null)

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center text-sm text-slate-400" style={{ height }}>
        No revenue data available for this period.
      </div>
    )
  }

  const safeHoverIdx = hoverIdx !== null && hoverIdx < data.length ? hoverIdx : null

  const W = 680
  const H = height
  const padL = 58
  const padR = 20
  const padT = 20
  const padB = 34
  const plotW = W - padL - padR
  const plotH = H - padT - padB

  const maxVal = Math.max(...data.map((d) => d.value), 1000)
  const yMax = Math.ceil((maxVal * 1.15) / 1000) * 1000
  const gridSteps = 4

  const getX = (i) =>
    data.length === 1 ? padL + plotW / 2 : padL + (i / (data.length - 1)) * plotW
  const getY = (val) => padT + plotH - (val / yMax) * plotH

  const pts = data.map((d, i) => ({ x: getX(i), y: getY(d.value), ...d }))
  const linePath = pts
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`
      const prev = pts[i - 1]
      const cx = (prev.x + p.x) / 2
      return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`
    })
    .join(' ')

  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${padT + plotH} L ${pts[0].x} ${padT + plotH} Z`
  const active = safeHoverIdx !== null ? pts[safeHoverIdx] : null

  return (
    <div className="relative w-full select-none">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ea580c" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ea580c" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {Array.from({ length: gridSteps + 1 }).map((_, idx) => {
          const val = (yMax / gridSteps) * idx
          const y = getY(val)
          const label = val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${Math.round(val)}`
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke={idx === 0 ? '#cbd5e1' : '#e2e8f0'}
                strokeDasharray={idx === 0 ? undefined : '4 4'}
              />
              <text x={padL - 10} y={y + 4} textAnchor="end" className="fill-slate-400 text-[11px] tabular-nums">
                {label}
              </text>
            </g>
          )
        })}

        {/* Area & Line */}
        <path d={areaPath} fill={`url(#${gradId})`} />
        <path d={linePath} fill="none" stroke="#ea580c" strokeWidth="2.5" strokeLinecap="round" />

        {/* Hover guide */}
        {active && (
          <line
            x1={active.x}
            y1={padT}
            x2={active.x}
            y2={padT + plotH}
            stroke="#94a3b8"
            strokeDasharray="3 3"
          />
        )}

        {/* Data points & hit zones */}
        {pts.map((p, i) => (
          <g key={p.label + i}>
            <text
              x={p.x}
              y={H - 10}
              textAnchor="middle"
              className={`text-[11px] transition-colors ${
                safeHoverIdx === i ? 'fill-slate-900 font-semibold' : 'fill-slate-400'
              }`}
            >
              {p.label}
            </text>
            <circle
              cx={p.x}
              cy={p.y}
              r={safeHoverIdx === i ? 5.5 : 3.2}
              fill="#ffffff"
              stroke="#ea580c"
              strokeWidth={safeHoverIdx === i ? 2.5 : 2}
              className="transition-all"
            />
            <rect
              x={p.x - plotW / Math.max(data.length * 2, 2)}
              y={padT}
              width={plotW / Math.max(data.length, 1)}
              height={plotH + padB}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          </g>
        ))}
      </svg>

      {active && (
        <div
          className="pointer-events-none absolute top-2 z-10 bg-slate-900 text-white rounded-lg shadow-lg px-3 py-2 text-xs whitespace-nowrap"
          style={{
            left: `${Math.min(Math.max((active.x / W) * 100, 12), 88)}%`,
            transform: 'translateX(-50%)',
          }}
        >
          <p className="text-slate-400 font-medium mb-0.5">{active.fullLabel || active.label}</p>
          <p className="font-bold text-sm tabular-nums">
            {valuePrefix}
            {active.value.toLocaleString('en-PK')}
          </p>
          {active.orders !== undefined && (
            <p className="text-slate-300 text-[11px] mt-0.5 tabular-nums">
              {active.orders} {active.orders === 1 ? 'order' : 'orders'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export function DonutChart({ segments = [], centerLabel = 'Total', centerValue }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0)
  const size = 156
  const stroke = 18
  const radius = (size - stroke) / 2
  const circ = 2 * Math.PI * radius
  let cumulative = 0

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={stroke}
          />
          {total > 0 &&
            segments.map((seg) => {
              if (seg.value <= 0) return null
              const frac = seg.value / total
              const dash = frac * circ
              const offset = -cumulative * circ
              cumulative += frac
              return (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${dash} ${circ - dash}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                />
              )
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
            {centerLabel}
          </span>
          <span className="text-xl font-bold text-slate-900 tabular-nums">
            {centerValue !== undefined ? centerValue : total}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full flex flex-col gap-2.5">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0
          return (
            <div key={seg.label} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-slate-600 truncate capitalize">{seg.label}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                <span className="font-semibold text-slate-900">{seg.value}</span>
                <span className="text-slate-400 w-9 text-right">{pct}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function HorizontalBarList({ items = [], valueFormatter = (v) => v.toLocaleString('en-PK'), color = '#ea580c' }) {
  const max = Math.max(...items.map((i) => i.value), 1)
  return (
    <div className="flex flex-col gap-3.5">
      {items.map((item) => (
        <div key={item.label}>
          <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
            <span className="font-medium text-slate-700 truncate">{item.label}</span>
            <div className="flex items-center gap-2 shrink-0 tabular-nums">
              {item.meta && <span className="text-[11px] text-slate-400">{item.meta}</span>}
              <span className="font-semibold text-slate-900">{valueFormatter(item.value)}</span>
            </div>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max((item.value / max) * 100, item.value > 0 ? 4 : 0)}%`,
                backgroundColor: item.color || color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
