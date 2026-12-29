import { StateGraph } from "@langchain/langgraph";
import { AgentState } from "./state.js";
import { router } from "./router.js";
import { chatAgent } from "./Agents/chat.agent.js";
import { searchAgent } from "./Agents/search.agent.js";
import { pptAgent } from "./Agents/ppt.agent.js";
import { pdfAgent } from "./Agents/pdf.agent.js";
import { imageAgent } from "./Agents/image.agent.js";
import { codingAgent } from "./Agents/coding.agent.js";

const workflow = new StateGraph(AgentState);

workflow.addNode("router", router);
workflow.addNode("chat", chatAgent);
workflow.addNode("coding", codingAgent);
workflow.addNode("search", searchAgent);
workflow.addNode("ppt", pptAgent);
workflow.addNode("pdf", pdfAgent);
workflow.addNode("image", imageAgent);

workflow.addEdge("__start__", "router");;
workflow.addConditionalEdges(
  "router",
  (state) => {
    switch (state.agent) {
      case "chat":
        return "chat";
      case "coding":
        return "coding";
      case "search":
        return "search";
      case "ppt":
        return "ppt";
      case "pdf":
        return "pdf";
      case "image":
        return "image";
      default:
        return "chat";
    }
  },
  {
    chat: "chat",
    coding: "coding",
    search: "search",
    ppt: "ppt",
    pdf: "pdf",
    image: "image",
  },
);

workflow.addEdge("search", "chat");
workflow.addEdge("chat", "__end__");
workflow.addEdge("coding", "__end__");
workflow.addEdge("ppt", "__end__");
workflow.addEdge("pdf", "__end__");
workflow.addEdge("image", "__end__");


export const graph = workflow.compile()