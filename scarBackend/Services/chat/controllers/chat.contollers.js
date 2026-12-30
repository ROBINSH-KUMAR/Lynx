import { asyncHandler } from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/apiResponse.js";
import Conversations from "../models/convesations.model.js";
import redisClient from "../../../Shared/redis/redis.js";
import Messages from "../models/message.mode.js";
import { messageSchema, conversationSchema, conversationParamsSchema } from "../../../Shared/validators/chat.validator.js";


export const createConversation = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];

  if (!userId) {
    throw new ApiError(401, "Unauthorized request");
  }

  const conversation = await Conversations.create({ userId });

  // Update Redis if cache already exists
  const cacheKey = `conversations:${userId}`;

  try {
    const cachedConversations = await redisClient.get(cacheKey);

    if (cachedConversations !== null) {
      const conversations = JSON.parse(cachedConversations);

      conversations.unshift(conversation.toObject());

      await redisClient.setex(
        cacheKey,
        30,
        JSON.stringify(conversations),
      );
    }
  } catch (error) {
    console.error("Redis cache update failed:", error);
  }

  return res.status(201).json(
    new ApiResponse(
      201,
      conversation,
      "Conversation created successfully",
    ),
  );
});
export const getConversation = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];

  if (!userId) {
    throw new ApiError(401, "Unauthorized request");
  }

  const cacheKey = `conversations:${userId}`;

  // Check Redis
  const cachedConversations = await redisClient.get(cacheKey);

  if (cachedConversations) {
    return res.status(200).json(
      new ApiResponse(
        200,
        JSON.parse(cachedConversations),
        "Conversations fetched successfully",
      ),
    );
  }

  // Fetch MongoDB
  const conversations = await Conversations.find({ userId }).sort({
    updatedAt: -1,
  });

  // Cache for 5 minutes
  await redisClient.setex(cacheKey, 30, JSON.stringify(conversations));

  return res.status(200).json(
    new ApiResponse(
      200,
      conversations,
      "Conversations fetched successfully",
    ),
  );
});
// export const saveMessage = asyncHandler(async (req, res) => {
//   const validation = messageSchema.safeParse(req.body);

//   if (!validation.success) {
//     throw new ApiError(400, "Invalid request body", validation.error.issues);
//   }
// const { conversationId, role, content } = validation.data;
//   const message = await Messages.create({
//     conversationId,
//     role,
//     content,
//   });

//   const cacheKey = `messages:${conversationId}`;

//   const exists = await redisClient.exists(cacheKey);

//   if (exists) {
//     await redisClient.rPush(cacheKey, JSON.stringify(message));
//     await redisClient.expire(cacheKey, 30);
//   }

//   return res
//     .status(201)
//     .json(new ApiResponse(201, message, "Message saved successfully"));
// });

export const saveMessage = asyncHandler(async (req, res) => {
  const validation = messageSchema.safeParse(req.body);
  if (!validation.success) {
    throw new ApiError(400, "Invalid request body", validation.error.issues);
  }
  const { conversationId, role, content } = validation.data;
  const userId = req.headers["x-user-id"];
  if (!userId) throw new ApiError(401, "Unauthorized request");

  const conversation = await Conversations.findOne({ _id: conversationId, userId });
  if (!conversation) throw new ApiError(404, "Conversation not found");

  const message = await Messages.create({
    conversationId,
    role,
    content,
  });

  const cacheKey = `messages:${conversationId}`;

  try {
    const exists = await redisClient.exists(`${cacheKey}:initialized`);

    if (exists) {
      await redisClient.rpush(cacheKey, JSON.stringify(message.toObject()));
      await redisClient.expire(cacheKey, 30);
      await redisClient.expire(`${cacheKey}:initialized`, 30);
    }
  } catch (error) {
    console.error("Redis write failed:", error);
  }

  return res
    .status(201)
    .json(new ApiResponse(201, message, "Message saved successfully"));
});

export const getMessages = asyncHandler(async (req, res) => {
  // 1. Validate params
  const validation = conversationParamsSchema.safeParse(req.params);

  if (!validation.success) {
    throw new ApiError(
      400,
      "Invalid conversation parameters",
      validation.error.issues,
    );
  }

  const { conversationId } = validation.data;
  const userId = req.headers["x-user-id"];

  if (!userId) {
    throw new ApiError(401, "Unauthorized request");
  }

  // 2. Verify conversation ownership
  const conversation = await Conversations.findOne({
    _id: conversationId,
    userId,
  });

  if (!conversation) {
    throw new ApiError(404, "Conversation not found");
  }

  const cacheKey = `messages:${conversationId}`;

  // 3. Check Redis
  try {
    const [initialized, cachedMessages] = await Promise.all([
      redisClient.exists(`${cacheKey}:initialized`),
      redisClient.lrange(cacheKey, 0, -1),
    ]);

    if (initialized) {
      return res.status(200).json(
        new ApiResponse(
          200,
          cachedMessages.map(JSON.parse),
          "Messages fetched from cache",
        ),
      );
    }
  } catch (error) {
    console.error("Redis read failed:", error);
  }

  // 4. Fetch MongoDB
  const messages = await Messages.find({ conversationId })
    .sort({ createdAt: 1 });

  // 5. Populate Redis
  try {
    const pipeline = redisClient.multi();

    if (messages.length > 0) {
      messages.forEach((message) => {
        pipeline.rpush(cacheKey, JSON.stringify(message.toObject()));
      });
    }

    pipeline.set(`${cacheKey}:initialized`, "1", { EX: 30 });

    await pipeline.exec();
  } catch (error) {
    console.error("Redis cache population failed:", error);
  }

  return res.status(200).json(
    new ApiResponse(200, messages, "Messages fetched successfully"),
  );
});

export const updateConversations = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];

  if (!userId) {
    throw new ApiError(401, "Unauthorized request");
  }

  const validation = conversationSchema.safeParse(req.body);
  if (!validation.success) {
    throw new ApiError(400, "Invalid request body", validation.error.issues);
  }

  const paramsValidation = conversationParamsSchema.safeParse(req.params);
  if (!paramsValidation.success) {
    throw new ApiError(
      400,
      "Invalid conversation parameters",
      paramsValidation.error.issues,
    );
  }

  const { title } = validation.data;
  const { conversationId } = paramsValidation.data;

  // 1. Update MongoDB
  const conversation = await Conversations.findOneAndUpdate(
    { _id: conversationId, userId },
    { $set: { title } },
    { new: true, runValidators: true },
  );

  if (!conversation) {
    throw new ApiError(404, "Conversation not found");
  }

  // 2. Update Redis cache if it exists
  const cacheKey = `conversations:${userId}`;

  try {
    const cachedConversations = await redisClient.get(cacheKey);

    if (cachedConversations !== null) {
      const conversations = JSON.parse(cachedConversations);

      const updatedConversations = conversations.map((item) =>
        item._id.toString() === conversationId
          ? conversation.toObject()
          : item,
      );

      await redisClient.setex(
        cacheKey,
        30,
        JSON.stringify(updatedConversations),
      );
    }
  } catch (error) {
    console.error("Redis cache update failed:", error);
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      conversation,
      "Conversation title updated successfully",
    ),
  );
});
