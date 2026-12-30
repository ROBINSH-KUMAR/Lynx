import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversations",
    },
    role: {
      type: String,
      enum: ["user", "assistant"],
    },
    content: String,
  },
  {
    timestamps: true,
  },
);

const Messages = mongoose.model("Messages", messageSchema);
export default Messages;
