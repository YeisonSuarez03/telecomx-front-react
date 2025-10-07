import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  userId: null,
  phone: null,
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserId(state, action) {
      state.userId = action.payload
    },
    clearUserId(state) {
      state.userId = null
    },
    setPhone(state, action) {
      state.phone = action.payload
    },
    clearPhone(state) {
      state.phone = null
    }
  }
})

export const { setUserId, clearUserId, setPhone, clearPhone } = userSlice.actions
export default userSlice.reducer
