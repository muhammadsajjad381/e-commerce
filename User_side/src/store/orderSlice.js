import { createSlice } from '@reduxjs/toolkit'
import { statusFlow } from '../config/orderStatus'
import { seedOrders } from '../data/seedOrders'
import { loadFromStorage, normalizeImageUrl, saveToStorage } from '../utils/format'

const hydrateOrder = (o) => ({
  ...o,
  items: Array.isArray(o.items)
    ? o.items.map((it) => ({ ...it, image: normalizeImageUrl(it.image) }))
    : [],
  invoiceNumber: o.invoiceNumber || `INV-${String(o.id || '').replace(/^ORD-/, '').slice(-6)}`,
  discount: Number(o.discount) || 0,
  tax: Number(o.tax) || 0,
  shipping: Number(o.shipping) || 0,
  promoCode: o.promoCode || null,
  trackingNumber: o.trackingNumber || '',
  internalNotes: o.internalNotes || '',
  statusHistory:
    Array.isArray(o.statusHistory) && o.statusHistory.length > 0
      ? o.statusHistory
      : [{ status: o.status || 'processing', at: o.date || new Date().toISOString(), by: 'System' }],
})

const loadOrders = () => {
  const saved = loadFromStorage('orders', null)
  if (Array.isArray(saved) && saved.length > 0) {
    const migrated = saved.map(hydrateOrder)
    saveToStorage('orders', migrated)
    return migrated
  }
  return seedOrders.map(hydrateOrder)
}

const persist = (items) => saveToStorage('orders', items)

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    items: loadOrders(),
  },
  reducers: {
    placeOrder: (state, action) => {
      state.items.unshift(hydrateOrder(action.payload))
      persist(state.items)
    },

    cancelOrder: (state, action) => {
      const id = typeof action.payload === 'object' ? action.payload.id : action.payload
      const by = typeof action.payload === 'object' ? action.payload.by || 'Customer' : 'Customer'
      const order = state.items.find((o) => o.id === id)
      if (order && order.status === 'processing') {
        order.status = 'cancelled'
        if (order.paymentStatus === 'paid') order.paymentStatus = 'refunded'
        order.statusHistory.push({
          status: 'cancelled',
          at: new Date().toISOString(),
          by,
        })
        persist(state.items)
      }
    },

    updateOrderStatus: (state, action) => {
      const { id, status, by = 'Admin' } = action.payload
      const order = state.items.find((o) => o.id === id)
      if (!order) return
      if (!statusFlow[order.status]?.includes(status)) return

      order.status = status
      order.statusHistory.push({
        status,
        at: new Date().toISOString(),
        by,
      })

      if (status === 'delivered' && order.paymentMethod === 'cod') {
        order.paymentStatus = 'paid'
      }
      if (status === 'cancelled' && order.paymentStatus === 'paid') {
        order.paymentStatus = 'refunded'
      }

      persist(state.items)
    },

    bulkUpdateOrderStatus: (state, action) => {
      const { ids, status, by = 'Admin' } = action.payload
      const idSet = new Set(ids)
      const now = new Date().toISOString()
      state.items.forEach((order) => {
        if (!idSet.has(order.id)) return
        if (!statusFlow[order.status]?.includes(status)) return
        order.status = status
        order.statusHistory.push({ status, at: now, by })
        if (status === 'delivered' && order.paymentMethod === 'cod') {
          order.paymentStatus = 'paid'
        }
        if (status === 'cancelled' && order.paymentStatus === 'paid') {
          order.paymentStatus = 'refunded'
        }
      })
      persist(state.items)
    },

    updateOrderPayment: (state, action) => {
      const { id, paymentStatus } = action.payload
      const order = state.items.find((o) => o.id === id)
      if (order) {
        order.paymentStatus = paymentStatus
        persist(state.items)
      }
    },

    updateOrderMeta: (state, action) => {
      const { id, trackingNumber, internalNotes } = action.payload
      const order = state.items.find((o) => o.id === id)
      if (order) {
        if (trackingNumber !== undefined) order.trackingNumber = trackingNumber
        if (internalNotes !== undefined) order.internalNotes = internalNotes
        persist(state.items)
      }
    },

    resetOrders: (state) => {
      state.items = seedOrders.map(hydrateOrder)
      persist(state.items)
    },
  },
})

export const {
  placeOrder,
  cancelOrder,
  updateOrderStatus,
  bulkUpdateOrderStatus,
  updateOrderPayment,
  updateOrderMeta,
  resetOrders,
} = orderSlice.actions
export default orderSlice.reducer
