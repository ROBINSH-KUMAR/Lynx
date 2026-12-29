import { ChatGroq } from "@langchain/groq";


const primary = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  maxRetries: 1,
});

const fallback1 = new ChatGroq({
  model: "llama-3.3-70b-versatile",
  temperature: 0,
  maxRetries: 1,
});

const fallback2 = new ChatGroq({
  model: "YOUR_OTHER_GROQ_MODEL",
  temperature: 0,
  maxRetries: 1,
});

export const groqLLM = primary.withFallbacks({
  fallbacks: [fallback1, fallback2],
});


