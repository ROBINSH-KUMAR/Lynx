import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const primary = new ChatGoogleGenerativeAI({
  model: "gemini-4-hydrogen",
  temperature: 0,
  maxRetries: 1,
});

const fallback1 = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  temperature: 0,
  maxRetries: 1,
});

const fallback2 = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-pro",
  temperature: 0,
  maxRetries: 1,
});

export const geminiLLM = primary.withFallbacks({
  fallbacks: [fallback1, fallback2],
});


