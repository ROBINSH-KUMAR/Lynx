import axios from "axios";
import { graph } from "../graph/graph.js";
export const agent = async (req, res) => {
  try {
    const { prompt, conversationId } = req.body;
    const userId = req.headers["x-user-id"];
    if (!userId) return res.status(401).json({ message: "Unauthorized request" });
    if (typeof prompt !== "string" || !prompt.trim() || !conversationId) {
      return res.status(400).json({ message: "prompt and conversationId are required" });
    }

    const chatServiceUrl = process.env.CHATSERVICE_URL;
    if (!chatServiceUrl) throw new Error("CHATSERVICE_URL is not configured");
    const chatHeaders = { "x-user-id": userId };

    const userResponse = await axios.post(`${chatServiceUrl}/messages`, {
      conversationId,
      role: "user",
      content: prompt.trim(),
    }, { headers: chatHeaders });

    const result = await graph.invoke({
      prompt: prompt.trim(),
      conversationId,
    });
    const assistantResponse = typeof result.aiResponse === "string"
      ? result.aiResponse
      : String(result.aiResponse ?? "");
    if (!assistantResponse.trim()) throw new Error("Agent returned an empty response");

    const assistantResult = await axios.post(`${chatServiceUrl}/messages`, {
      conversationId,
      role: "assistant",
      content: assistantResponse,
    }, { headers: chatHeaders });

    return res.status(200).json({
      userMessage: userResponse.data?.data ?? userResponse.data,
      assistantMessage: assistantResult.data?.data ?? assistantResult.data,
    });
  } catch (error) {
    console.error("Agent request failed:", error);
    return res.status(500).json({ message: "Unable to process the message" });
  }
};
