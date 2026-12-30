import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  conversations: [],
  selectedConversationId: null,
};

const conversationSlice = createSlice({
  name: "conversation",
  initialState,
  reducers: {
    setConversation: (state, action) => {
      state.conversations = action.payload;
    },

    addConversation: (state, action) => {
      const newConversation = action.payload;

      const id =
        newConversation?._id ??
        newConversation?.id ??
        newConversation?.conversationId;

      const exists = state.conversations.some(
        (conversation) =>
          (conversation._id ??
            conversation.id ??
            conversation.conversationId) === id
      );

      if (!exists) {
        state.conversations.unshift(newConversation);
      }
    },

    setSelectedConversation: (state, action) => {
      state.selectedConversationId = action.payload;
    },

    clearSelectedConversation: (state) => {
      state.selectedConversationId = null;
    },

    deleteConversation: (state, action) => {
      state.conversations = state.conversations.filter(
        (conversation) =>
          (conversation._id ??
            conversation.id ??
            conversation.conversationId) !== action.payload
      );

      if (state.selectedConversationId === action.payload) {
        state.selectedConversationId = null;
      }
    },
  },
});

export const {
  setConversation,
  addConversation,
  setSelectedConversation,
  clearSelectedConversation,
  deleteConversation,
} = conversationSlice.actions;

export default conversationSlice.reducer;