import { createSlice } from '@reduxjs/toolkit'
import { FREE_SHIPPING_FROM, SHIPPING_FEE, PLATFORM_COMMISSION_RATE, DEFAULT_TAX_RATE } from '../config/orderStatus'
import { loadFromStorage, saveToStorage } from '../utils/format'

const defaultSettings = {
  storeName: 'MarketHub Enterprise',
  currency: 'Rs.',
  shippingFee: SHIPPING_FEE,
  freeShippingFrom: FREE_SHIPPING_FROM,
  taxRate: DEFAULT_TAX_RATE,
  commissionRate: PLATFORM_COMMISSION_RATE,
  lowStockThreshold: 5,
  supportEmail: 'muhammadsajjad1328@gmail.com',
  supportPhone: '+92 303 2681310',
  hqAddress: 'Lahore, Punjab, Pakistan',
}

const savedSettings = loadFromStorage('mh_settings', null)

const settingsSlice = createSlice({
  name: 'settings',
  initialState: { ...defaultSettings, ...(savedSettings || {}) },
  reducers: {
    updateSettings: (state, action) => {
      Object.assign(state, action.payload)
      saveToStorage('mh_settings', { ...state })
    },
    resetSettings: (state) => {
      Object.assign(state, defaultSettings)
      saveToStorage('mh_settings', defaultSettings)
    },
  },
})

export const { updateSettings, resetSettings } = settingsSlice.actions
export default settingsSlice.reducer
