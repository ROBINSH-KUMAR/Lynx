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
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const incomingIds = new Set(incoming.map((item) => item?._id ?? item?.id ?? item?.conversationId));
      state.conversations = [
        ...incoming,
        ...state.conversations.filter((item) => {
          const id = item?._id ?? item?.id ?? item?.conversationId;
          return id && !incomingIds.has(id);
        }),
      ];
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

    updateConversationTitle: (state, action) => {
      const { conversationId, title } = action.payload;
      const conversation = state.conversations.find((item) =>
        (item._id ?? item.id ?? item.conversationId) === conversationId
      );
      if (conversation && typeof title === "string" && title.trim()) {
        conversation.title = title.trim();
      }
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
  updateConversationTitle,
  clearSelectedConversation,
  deleteConversation,
} = conversationSlice.actions;

export default conversationSlice.reducer;
