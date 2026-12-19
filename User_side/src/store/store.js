import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './cartSlice'
import wishlistReducer from './wishlistSlice'
import orderReducer from './orderSlice'
import productReducer from './productSlice'
import authReducer from './authSlice'
import uiReducer from './uiSlice'
import auditReducer from './auditSlice'
import settingsReducer from './settingsSlice'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
    orders: orderReducer,
    products: productReducer,
    auth: authReducer,
    ui: uiReducer,
    audit: auditReducer,
    settings: settingsReducer,
  },
})
