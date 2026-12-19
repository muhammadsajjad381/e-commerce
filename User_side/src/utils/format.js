export function formatCurrency(amount, currency = 'Rs.') {
  const num = Number(amount) || 0
  return `${currency} ${num.toLocaleString('en-PK')}`
}

export function formatCompactCurrency(amount) {
  const num = Number(amount) || 0
  if (num >= 1_000_000) return `Rs. ${(num / 1_000_000).toFixed(2)}M`
  if (num >= 1_000) return `Rs. ${(num / 1_000).toFixed(1)}K`
  return `Rs. ${num.toLocaleString('en-PK')}`
}

export function formatDate(iso, options) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(
    'en-GB',
    options || { day: 'numeric', month: 'short', year: 'numeric' }
  )
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatRelativeTime(iso) {
  if (!iso) return '—'
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(iso)
}

export function getInitials(name = 'MH') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('')
}

export function calculateMarginPercent(price, costPrice) {
  const p = Number(price) || 0
  const c = Number(costPrice) || 0
  if (p <= 0) return 0
  return Math.round(((p - c) / p) * 100)
}

export function generateSku(category = 'GEN', id = Date.now()) {
  const prefix = (category || 'GEN').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'GEN'
  const suffix = String(id).slice(-4).padStart(4, '0')
  return `MH-${prefix}-${suffix}`
}

export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    console.warn(`Unable to persist "${key}" to localStorage.`)
    return false
  }
}

export function normalizeImageUrl(url) {
  if (typeof url !== 'string' || !url) return url
  // Migrate legacy cached .jpg product paths in localStorage to .jpeg
  if (url.startsWith('/images/products/') && url.endsWith('.jpg')) {
    return url.slice(0, -4) + '.jpeg'
  }
  return url
}
