import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

// Import dependencies after dotenv loads
const { default: express } = await import("express");
const { default: connectDB } = await import("./config/db.js");
const { default: router } = await import("./router/agent.router.js");

const app = express();
app.use(express.json({ limit: "16kb" }));

app.get("/", (req, res) => {
  res.send("Agent service is running");
});

app.use("/api/v1/agent", router);

const PORT = process.env.PORT || 8003;

connectDB()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`Agent Service running on http://localhost:${PORT}`);
    });

    server.on("error", (err) => {
      console.error("SERVER ERROR:", err);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  });
