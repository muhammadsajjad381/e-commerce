import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage, saveToStorage } from '../utils/format'

const savedWishlist = loadFromStorage('wishlist', [])

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: Array.isArray(savedWishlist) ? savedWishlist : [],
  },
  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload
      const exists = state.items.find((item) => item.id === product.id)

      if (exists) {
        state.items = state.items.filter((item) => item.id !== product.id)
      } else {
        state.items.push(product)
      }

      saveToStorage('wishlist', state.items)
    },

    removeFromWishlist: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
      saveToStorage('wishlist', state.items)
    },

    clearWishlist: (state) => {
      state.items = []
      saveToStorage('wishlist', [])
    },
  },
})

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
