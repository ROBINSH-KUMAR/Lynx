import dotenv from "dotenv";
dotenv.config();
import express from "express";
import connectDB from "./config/db.js";


const app = express();

app.get("/",(req,res)=>{
  res.send("Agent service is running")
})

const PORT = process.env.PORT || 8003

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
