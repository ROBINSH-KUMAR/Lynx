import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import chatRoutes from "./router/chat.routes.js";
dotenv.config();

const app = express();
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use("/api/v1/chat", chatRoutes);
app.get("/", (req, res) => {
  res.send("Chat service is running");
});

const PORT = process.env.PORT || 8002;

connectDB()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`Chat Service running on http://localhost:${PORT}`);
    });

    server.on("error", (err) => {
      console.error("SERVER ERROR:", err);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  });
