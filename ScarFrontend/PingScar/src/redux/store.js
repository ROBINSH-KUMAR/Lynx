import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./slice/userSlice.js"
import conversationReducer from "./slice/conversationsSlice.js"
export const store = configureStore({
  reducer: {
    user:userReducer,
    conversation:conversationReducer
  },
});
