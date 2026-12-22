import { z } from "zod";

// Body validation
export const messageSchema = z.object({
  conversationId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(20000),
}).strict();

export const conversationSchema = z.object({
  title: z.string().trim().min(1).max(100).optional(),
}).strict();


// Params validation
export const conversationParamsSchema = z.object({
  conversationId: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid conversation ID",
  ),
}).strict();


// Query validation
export const messageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
}).strict();