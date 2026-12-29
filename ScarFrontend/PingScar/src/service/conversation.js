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
