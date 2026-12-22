import express from "express";

import {
  createConversation,
  getConversation,
  getMessages,
  saveMessage,
  updateConversations,
} from "../controllers/chat.contollers.js";

const router = express.Router();

// Conversations
router.post("/conversations", createConversation);
router.get("/conversations", getConversation);
router.patch("/conversations/:conversationId", updateConversations);

// Messages
router.post("/messages", saveMessage);
router.get("/conversations/:conversationId/messages", getMessages);

export default router;