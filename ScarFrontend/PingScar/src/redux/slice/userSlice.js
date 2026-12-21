import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: {
    user: null,
    isAuthenticated: false,
    isLoading: true,
  },
  reducers: {
  setUserData: (state, action) => {
    state.user = action.payload;
    state.isAuthenticated = true;
    state.isLoading = false;
  },

  clearUser: (state) => {
    state.user = null;
    state.isAuthenticated = false;
    state.isLoading = false;
  },

  setLoading: (state, action) => {
    state.isLoading = action.payload;
  },
}
});

export const { setUserData, clearUser, setLoading } =
  userSlice.actions;

export default userSlice.reducer;
