import { createSlice } from '@reduxjs/toolkit'
import { DEMO_USERS } from '../config/erp'
import { loadFromStorage, saveToStorage } from '../utils/format'

const savedAuth = loadFromStorage('mh_auth', null)

const initialState = savedAuth || {
  user: DEMO_USERS.admin,
  isAuthenticated: true,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginUser: (state, action) => {
      state.user = action.payload
      state.isAuthenticated = true
      saveToStorage('mh_auth', state)
    },
    logoutUser: (state) => {
      state.user = null
      state.isAuthenticated = false
      saveToStorage('mh_auth', state)
    },
    switchRole: (state, action) => {
      const role = action.payload
      const preset = DEMO_USERS[role]
      if (preset) {
        state.user = preset
        state.isAuthenticated = true
        saveToStorage('mh_auth', state)
      }
    },
    updateProfile: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
        saveToStorage('mh_auth', state)
      }
    },
  },
})

export const { loginUser, logoutUser, switchRole, updateProfile } = authSlice.actions
export default authSlice.reducer
