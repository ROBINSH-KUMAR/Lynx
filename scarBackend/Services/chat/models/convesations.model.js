import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "New Chat",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);


const Conversations = mongoose.model("Conversations", ConversationSchema);

export default Conversations