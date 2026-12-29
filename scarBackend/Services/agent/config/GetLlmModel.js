import { geminiLLM } from "./gemini.js";
import { groqLLM } from "./groq.js";

export const getModel = (modelName) => {
  switch (modelName) {
    case "coding":
      return geminiLLM;

    case "chat":
      return groqLLM;

    case "search":
      return groqLLM;

    default:
      return groqLLM;
  }
};