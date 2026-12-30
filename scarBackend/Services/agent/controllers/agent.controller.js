import axios from "axios";
import { graph } from "../graph/graph.js";
import { getModel } from "../config/GetLlmModel.js";

const suggestConversationTitle = async (prompt) => {
  const llm = await getModel("chat");
  const response = await llm.invoke([
    {
      role: "system",
      content: "Create a concise, specific title for a chat based on the user's first message. Return only the title, with no quotes or extra text. Use at most 6 words and 60 characters.",
    },
    { role: "human", content: prompt },
  ]);
  const content = response?.content;
  const text = typeof content === "string"
    ? content
    : Array.isArray(content)
      ? content.map((part) => typeof part === "string" ? part : part?.text ?? "").join(" ")
      : "";
  return text.replace(/[\r\n"']/g, " ").replace(/\s+/g, " ").trim().slice(0, 60).trim();
};

export const agent = async (req, res) => {
  try {
    const { prompt, conversationId, generateTitle = false } = req.body;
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

    const titlePromise = generateTitle
      ? suggestConversationTitle(prompt.trim()).catch((error) => {
          console.error("Unable to suggest conversation title:", error);
          return null;
        })
      : Promise.resolve(null);
    const [result, suggestedTitle] = await Promise.all([
      graph.invoke({ prompt: prompt.trim(), conversationId }),
      titlePromise,
    ]);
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
      suggestedTitle,
    });
  } catch (error) {
    console.error("Agent request failed:", error);
    return res.status(500).json({ message: "Unable to process the message" });
  }
};
