import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    ConversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversations",
    },
    role: {
      type: String,
      enum: ["user", "assistent"],
    },
    content: String,
  },
  {
    timestamps: true,
  },
);

const Messages = mongoose.model("Messages", messageSchema);
export default Messages;
