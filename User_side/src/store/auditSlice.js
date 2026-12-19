import { createSlice } from '@reduxjs/toolkit'
import { seedAuditLogs } from '../data/seedOrders'
import { loadFromStorage, saveToStorage } from '../utils/format'

const savedLogs = loadFromStorage('mh_audit_logs', null)

const auditSlice = createSlice({
  name: 'audit',
  initialState: {
    logs: Array.isArray(savedLogs) && savedLogs.length > 0 ? savedLogs : seedAuditLogs,
  },
  reducers: {
    logActivity: (state, action) => {
      const entry = {
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toISOString(),
        actor: action.payload.actor || 'System',
        role: action.payload.role || 'system',
        module: action.payload.module || 'System',
        action: action.payload.action || 'Action Recorded',
        details: action.payload.details || '',
        severity: action.payload.severity || 'info',
      }
      state.logs.unshift(entry)
      if (state.logs.length > 200) {
        state.logs = state.logs.slice(0, 200)
      }
      saveToStorage('mh_audit_logs', state.logs)
    },
    clearAuditLogs: (state) => {
      state.logs = []
      saveToStorage('mh_audit_logs', state.logs)
    },
    resetAuditLogs: (state) => {
      state.logs = seedAuditLogs
      saveToStorage('mh_audit_logs', state.logs)
    },
  },
})

export const { logActivity, clearAuditLogs, resetAuditLogs } = auditSlice.actions
export default auditSlice.reducer
