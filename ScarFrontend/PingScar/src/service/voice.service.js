import api from "../../utils/axios.js";

export const getLiveKitToken = async () => {
  const { data } = await api.post("/agent/livekit/token");
  return data?.data ?? data;
};
