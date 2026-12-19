import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiTrash2 } from 'react-icons/fi'
import DataTable from '../../components/erp/DataTable'
import { StatusBadge } from '../../components/erp/StatusBadge'
import { ConfirmDialog } from '../../components/erp/Modal'
import { clearAuditLogs } from '../../store/auditSlice'
import { addToast } from '../../store/uiSlice'
import { formatDateTime } from '../../utils/format'

function AdminAudit() {
  const logs = useSelector((state) => state.audit.logs)
  const dispatch = useDispatch()
  const [moduleFilter, setModuleFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')
  const [confirmClear, setConfirmClear] = useState(false)

  const modules = useMemo(() => [...new Set(logs.map((l) => l.module))], [logs])

  const filtered = useMemo(
    () =>
      logs.filter((l) => {
        if (moduleFilter !== 'all' && l.module !== moduleFilter) return false
        if (severityFilter !== 'all' && l.severity !== severityFilter) return false
        return true
      }),
    [logs, moduleFilter, severityFilter]
  )

  const columns = [
    {
      key: 'timestamp',
      label: 'Timestamp',
      sortable: true,
      sortValue: (l) => new Date(l.timestamp).getTime(),
      render: (l) => <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap">{formatDateTime(l.timestamp)}</span>,
    },
    {
      key: 'actor',
      label: 'Actor / Role',
      sortable: true,
      render: (l) => (
        <div>
          <p className="font-semibold text-slate-900">{l.actor}</p>
          <p className="text-[10px] uppercase tracking-wider text-slate-400">{l.role}</p>
        </div>
      ),
    },
    {
      key: 'module',
      label: 'Module',
      sortable: true,
      render: (l) => (
        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
          {l.module}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Event / Details',
      render: (l) => (
        <div className="max-w-md">
          <p className="font-semibold text-slate-900">{l.action}</p>
          <p className="text-[11px] text-slate-500">{l.details}</p>
        </div>
      ),
    },
    {
      key: 'severity',
      label: 'Severity',
      sortable: true,
      render: (l) => <StatusBadge value={l.severity} size="xs" />,
    },
  ]

  return (
    <>
      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Search actor, action, SKU, order ID..."
        searchKeys={['actor', 'module', 'action', 'details', 'role']}
        defaultSort={{ key: 'timestamp', dir: 'desc' }}
        exportFileName="markethub-audit-log"
        exportColumns={[
          { header: 'Timestamp', accessor: (l) => formatDateTime(l.timestamp) },
          { header: 'Actor', key: 'actor' },
          { header: 'Role', key: 'role' },
          { header: 'Module', key: 'module' },
          { header: 'Action', key: 'action' },
          { header: 'Details', key: 'details' },
          { header: 'Severity', key: 'severity' },
        ]}
        onExportSuccess={(n) => dispatch(addToast({ title: 'Audit Log Exported', message: `${n} events saved.`, type: 'info' }))}
        filters={
          <>
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-orange-500"
            >
              <option value="all">All modules</option>
              {modules.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-orange-500"
            >
              <option value="all">All severities</option>
              <option value="info">Info</option>
              <option value="success">Success</option>
              <option value="warning">Warning</option>
              <option value="danger">Critical</option>
            </select>
          </>
        }
        toolbarExtra={
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition"
          >
            <FiTrash2 size={13} /> Clear Log
          </button>
        }
      />

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear Audit History?"
        message="This will remove all stored activity log records from local storage. Continue?"
        confirmLabel="Clear Logs"
        onConfirm={() => {
          dispatch(clearAuditLogs())
          dispatch(addToast({ title: 'Audit Log Cleared', type: 'warning' }))
        }}
      />
    </>
  )
}

export default AdminAudit
