import { createSlice } from '@reduxjs/toolkit'

let toastSeq = 1

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [],
    commandPaletteOpen: false,
    sidebarPinned: false,
  },
  reducers: {
    addToast: (state, action) => {
      const payload =
        typeof action.payload === 'string'
          ? { title: action.payload, type: 'success' }
          : action.payload
      state.toasts.push({
        id: toastSeq++,
        type: payload.type || 'success',
        title: payload.title || '',
        message: payload.message || '',
        duration: payload.duration ?? 3200,
      })
      if (state.toasts.length > 5) {
        state.toasts.shift()
      }
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload)
    },
    setCommandPaletteOpen: (state, action) => {
      state.commandPaletteOpen = Boolean(action.payload)
    },
    toggleCommandPalette: (state) => {
      state.commandPaletteOpen = !state.commandPaletteOpen
    },
    toggleSidebarPinned: (state) => {
      state.sidebarPinned = !state.sidebarPinned
    },
  },
})

export const {
  addToast,
  removeToast,
  setCommandPaletteOpen,
  toggleCommandPalette,
  toggleSidebarPinned,
} = uiSlice.actions
export default uiSlice.reducer
