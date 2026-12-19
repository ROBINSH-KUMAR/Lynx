
import dotenv from "dotenv";

dotenv.config();

// Dynamic imports: dotenv must load first
const [
  { default: express },
  { default: cors },
  { default: cookieParser },
  { default: passport },
  { default: connectDB },
] = await Promise.all([
  import("express"),
  import("cors"),
  import("cookie-parser"),
  import("passport"),
  import("./config/db.js"),
]);

// Import Passport strategy after dotenv
await import("./config/passport.js");

const { default: userRouter } = await import(
  "./routes/user.routes.js"
);

const PORT = process.env.PORT || 8001;

const app = express();

// Middlewares
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));

app.use(cookieParser());
app.use(passport.initialize());

// Routes
app.use("/api/v1/auth", userRouter);

app.get("/", (req, res) => {
  res.send("Auth Service is running");
});

// Database and server
connectDB()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`Auth Service running on http://localhost:${PORT}`);
    });

    server.on("error", (err) => {
      console.error("SERVER ERROR:", err);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  });
