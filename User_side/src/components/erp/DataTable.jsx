import { useMemo, useState } from 'react'
import {
  FiSearch,
  FiDownload,
  FiChevronLeft,
  FiChevronRight,
  FiChevronUp,
  FiChevronDown,
  FiInbox,
} from 'react-icons/fi'
import { exportToCsv } from '../../utils/csv'

function DataTable({
  data = [],
  columns = [],
  rowKey = 'id',
  searchPlaceholder = 'Search records...',
  searchKeys = [],
  filters = null,
  toolbarExtra = null,
  selectable = false,
  bulkActions = null,
  exportFileName = null,
  exportColumns = null,
  defaultSort = null,
  pageSizeOptions = [8, 15, 30],
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  onRowClick = null,
  onExportSuccess = null,
}) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState(defaultSort || { key: null, dir: 'asc' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(pageSizeOptions[0] || 10)
  const [selectedIds, setSelectedIds] = useState([])
  const [compact, setCompact] = useState(false)

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q || searchKeys.length === 0) return data
    return data.filter((row) =>
      searchKeys.some((key) => {
        const val = typeof key === 'function' ? key(row) : row[key]
        return String(val ?? '').toLowerCase().includes(q)
      })
    )
  }, [data, search, searchKeys])

  const sortedData = useMemo(() => {
    if (!sort.key) return filteredData
    const col = columns.find((c) => c.key === sort.key)
    const getVal = (row) => (col?.sortValue ? col.sortValue(row) : row[sort.key])
    return [...filteredData].sort((a, b) => {
      const av = getVal(a)
      const bv = getVal(b)
      if (av === bv) return 0
      if (av === null || av === undefined) return 1
      if (bv === null || bv === undefined) return -1
      const cmp =
        typeof av === 'number' && typeof bv === 'number'
          ? av - bv
          : String(av).localeCompare(String(bv))
      return sort.dir === 'asc' ? cmp : -cmp
    })
  }, [filteredData, sort, columns])

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const startIdx = (safePage - 1) * pageSize
  const pageRows = sortedData.slice(startIdx, startIdx + pageSize)

  const toggleSort = (key) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' }
    )
  }

  const pageIds = pageRows.map((r) => (typeof rowKey === 'function' ? rowKey(r) : r[rowKey]))
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id))

  const toggleSelectAllPage = () => {
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)))
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...pageIds])])
    }
  }

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const clearSelection = () => setSelectedIds([])

  const handleExport = () => {
    const ok = exportToCsv(exportFileName || 'markethub-export', sortedData, exportColumns)
    if (ok && onExportSuccess) onExportSuccess(sortedData.length)
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
      {/* Toolbar */}
      <div className="p-3.5 sm:p-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          {searchKeys.length > 0 && (
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <FiSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition"
              />
            </div>
          )}
          {filters}
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {toolbarExtra}
          <button
            type="button"
            onClick={() => setCompact((v) => !v)}
            className="px-2.5 py-2 text-[11px] font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition"
            title="Toggle row density"
          >
            {compact ? 'Comfort' : 'Compact'}
          </button>
          {exportFileName && (
            <button
              type="button"
              onClick={handleExport}
              disabled={sortedData.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <FiDownload size={13} />
              CSV
            </button>
          )}
        </div>
      </div>

      {/* Bulk action bar */}
      {selectable && selectedIds.length > 0 && bulkActions && (
        <div className="px-4 py-2.5 bg-slate-900 text-white flex items-center justify-between gap-3 flex-wrap animate-fade-in">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-semibold tabular-nums">{selectedIds.length} selected</span>
            <button
              type="button"
              onClick={clearSelection}
              className="text-slate-300 hover:text-white underline"
            >
              Clear
            </button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {bulkActions(selectedIds, clearSelection)}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    onChange={toggleSelectAllPage}
                    className="rounded accent-orange-600 w-3.5 h-3.5"
                    aria-label="Select all rows on page"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 whitespace-nowrap ${col.headerClassName || ''} ${
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''
                  }`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className={`inline-flex items-center gap-1 hover:text-slate-900 transition ${
                        col.align === 'right' ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <span>{col.label}</span>
                      <span className="flex flex-col leading-none text-slate-300">
                        <FiChevronUp
                          size={10}
                          className={sort.key === col.key && sort.dir === 'asc' ? 'text-orange-600' : ''}
                        />
                        <FiChevronDown
                          size={10}
                          className={`-mt-1 ${sort.key === col.key && sort.dir === 'desc' ? 'text-orange-600' : ''}`}
                        />
                      </span>
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs sm:text-[13px]">
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-16 text-center">
                  <FiInbox size={34} className="mx-auto text-slate-300 mb-3" />
                  <p className="text-sm font-semibold text-slate-700">{emptyTitle}</p>
                  <p className="text-xs text-slate-400 mt-1">{emptyDescription}</p>
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                const id = typeof rowKey === 'function' ? rowKey(row) : row[rowKey]
                const isSelected = selectedIds.includes(id)
                return (
                  <tr
                    key={id}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={`transition-colors ${
                      isSelected ? 'bg-orange-50/50' : 'hover:bg-slate-50/80'
                    } ${onRowClick ? 'cursor-pointer' : ''}`}
                  >
                    {selectable && (
                      <td className="px-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectRow(id)}
                          className="rounded accent-orange-600 w-3.5 h-3.5"
                          aria-label={`Select row ${id}`}
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 ${compact ? 'py-2' : 'py-3'} ${col.className || ''} ${
                          col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''
                        }`}
                      >
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            Showing{' '}
            <strong className="text-slate-700">
              {sortedData.length === 0 ? 0 : startIdx + 1}–{Math.min(startIdx + pageSize, sortedData.length)}
            </strong>{' '}
            of <strong className="text-slate-700">{sortedData.length}</strong> records
          </span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setPage(1)
            }}
            className="bg-white border border-slate-200 rounded-md px-2 py-1 text-xs outline-none focus:border-orange-500"
          >
            {pageSizeOptions.map((sz) => (
              <option key={sz} value={sz}>
                {sz} / page
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
            aria-label="Previous page"
          >
            <FiChevronLeft size={14} />
          </button>
          <span className="px-2.5 font-medium text-slate-700 tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
            aria-label="Next page"
          >
            <FiChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default DataTable
