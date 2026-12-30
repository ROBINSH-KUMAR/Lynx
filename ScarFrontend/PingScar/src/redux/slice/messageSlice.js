import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  messages: [],
  conversationId: null,
  loading: false,
  error: null,
};

const messageSlice = createSlice({
  name: "messages",
  initialState,

  reducers: {
    setMessage: (state, action) => {
      const payload = action.payload;
      state.messages = Array.isArray(payload) ? payload : (payload?.messages ?? []);
      state.conversationId = Array.isArray(payload) ? state.conversationId : (payload?.conversationId ?? state.conversationId);
      state.error = null;
    },

    addMessage: (state, action) => {
      const message = action.payload;
      const id = message?._id ?? message?.id ?? message?.messageId;
      if (!id || !state.messages.some((item) => (item?._id ?? item?.id ?? item?.messageId) === id)) {
        state.messages.push(message);
      }
    },

    updateMessage: (state, action) => {
      const { id, updates } = action.payload;

      const message = state.messages.find(
        (msg) => msg._id === id || msg.id === id
      );

      if (message) {
        Object.assign(message, updates);
      }
    },

    deleteMessage: (state, action) => {
      state.messages = state.messages.filter(
        (msg) =>
          msg._id !== action.payload &&
          msg.id !== action.payload
      );
    },

    clearMessages: (state) => {
      state.messages = [];
      state.conversationId = null;
      state.error = null;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setMessageError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const {
  setMessage,
  addMessage,
  updateMessage,
  deleteMessage,
  clearMessages,
  setLoading,
  setMessageError,
} = messageSlice.actions;

export default messageSlice.reducer;
