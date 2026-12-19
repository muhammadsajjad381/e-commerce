export function exportToCsv(filename, rows, columns) {
  if (!rows || rows.length === 0) return false

  const cols =
    columns ||
    Object.keys(rows[0]).map((key) => ({ key, header: key }))

  const escape = (val) => {
    const str = val === null || val === undefined ? '' : String(val)
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const headerLine = cols.map((c) => escape(c.header)).join(',')
  const bodyLines = rows.map((row) =>
    cols
      .map((c) => {
        const value = typeof c.accessor === 'function' ? c.accessor(row) : row[c.key]
        return escape(value)
      })
      .join(',')
  )

  const csv = [headerLine, ...bodyLines].join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  return true
}

export function exportJsonBackup(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.json') ? filename : `${filename}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
