import api from "../../utils/axios.js";

export const sendMessage = async (payload) => {
  const { data } = await api.post("/agent/chat", payload);
  return data;
};
