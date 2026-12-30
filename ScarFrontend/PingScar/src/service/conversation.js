import api from "../../utils/axios";

export const getConversation = async () => {
  try {
    const response = await api.get("chat/conversations");
    return response.data;
  } catch (error) {
    console.error("Error retrieving conversations:", error);
    throw error;
  }
};

export const createConversation = async () => {
  try {
    const response = await api.post("chat/conversations");
    return response.data;
  } catch (error) {
    console.error("Error creating conversation:", error);
    throw error;
  }
};

export const getMessage = async (conversationId) => {
  const { data } = await api.get(`chat/conversations/${conversationId}/messages`);
  return data;
};

export const saveMessage = async (message) => {
  const { data } = await api.post("chat/messages", message);
  return data;
};

export const UpdateConversation = async ({ conversationId, ...updates }) => {
  const { data } = await api.patch(`chat/conversations/${conversationId}`, updates);
  return data?.data ?? data;
};
