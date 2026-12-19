import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage, normalizeImageUrl, saveToStorage } from '../utils/format'

const rawCart = loadFromStorage('cart', [])
const savedCart = Array.isArray(rawCart)
  ? rawCart.map((item) => ({ ...item, image: normalizeImageUrl(item.image) }))
  : []
const savedPromo = loadFromStorage('mh_cart_promo', null)

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: Array.isArray(savedCart) ? savedCart : [],
    promoCode: savedPromo,
  },
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload
      const existing = state.items.find((item) => item.id === product.id)

      if (existing) {
        const nextQty = existing.qty + (product.qty || 1)
        existing.qty = product.stock ? Math.min(product.stock, nextQty) : nextQty
        if (product.stock !== undefined) existing.stock = product.stock
        if (product.seller) existing.seller = product.seller
        if (product.sku) existing.sku = product.sku
      } else {
        state.items.push({
          ...product,
          qty: product.qty || 1,
        })
      }

      saveToStorage('cart', state.items)
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
      saveToStorage('cart', state.items)
    },

    updateQty: (state, action) => {
      const { id, qty } = action.payload
      const item = state.items.find((i) => i.id === id)
      if (item) {
        const safeQty = Math.max(1, Number(qty) || 1)
        item.qty = item.stock ? Math.min(item.stock, safeQty) : safeQty
      }
      saveToStorage('cart', state.items)
    },

    applyPromo: (state, action) => {
      state.promoCode = action.payload || null
      saveToStorage('mh_cart_promo', state.promoCode)
    },

    clearCart: (state) => {
      state.items = []
      state.promoCode = null
      saveToStorage('cart', [])
      saveToStorage('mh_cart_promo', null)
    },
  },
})

export const { addToCart, removeFromCart, updateQty, applyPromo, clearCart } = cartSlice.actions
export default cartSlice.reducer
