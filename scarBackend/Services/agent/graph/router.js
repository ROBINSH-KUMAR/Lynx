import { getModel } from "../config/GetLlmModel.js";

export const router = async (state) => {
  const llmModel = await getModel("router");

  const prompt = `
You are an AI Agent Router responsible for classifying user requests and selecting the most appropriate agent.

Available Agents:

1. chat
   - General conversations
   - Explanations and learning
   - Answering questions
   - Brainstorming and conceptual discussions

2. search
   - Current events and latest information
   - News and real-time data
   - Web research and information retrieval

3. coding
   - Writing and debugging code
   - Programming and software development
   - Code reviews and technical implementation

4. pdf
   - Questions about PDF generation
   - Reading and analyzing PDF documents
   - Document context and extraction

5. ppt
   - Creating and editing PowerPoint presentations
   - Presentation design and content generation

6. image
   - Image generation
   - Image editing and transformation
   - Visual design and illustrations

Routing Rules:
- Analyze the user's intent carefully.
- Select exactly one agent based on the primary objective.
- Prefer search when current information is required.
- Prefer coding for programming-related tasks.
- Prefer chat for general knowledge and conceptual discussions.
- Do not explain your selection.

Output Rules:
Return ONLY one of these exact lowercase words:

chat
search
coding
pdf
ppt
image

No explanations, punctuation, markdown, or additional text.

User Query: ${state.prompt}
`;

  const response = await llmModel.invoke(prompt);

  const agent = response.content.trim().toLowerCase();

  const validAgents = [
    "chat",
    "search",
    "coding",
    "pdf",
    "ppt",
    "image",
  ];

  if (!validAgents.includes(agent)) {
    throw new Error(`Invalid agent returned by router: ${agent}`);
  }
console.log(response)
  return {
    ...state,
    agent:response.content.trim().toLowerCase()
  };
};
