import dotenv from "dotenv";
dotenv.config();
import cookieParser from "cookie-parser";
import express from "express";
import proxy from "express-http-proxy";
import cors from "cors";
import { verifyJWT } from "./middlewares/verifyJWT.js";
const PORT = process.env.PORT || 8000;

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());
app.use(cookieParser());
const publicRoutes = ["/google", "/google/callback", "/refresh-token"];

app.use(
  "/api/v1/auth",
  (req, res, next) => {
    if (publicRoutes.includes(req.path)) {
      return next();
    }

    return verifyJWT(req, res, next);
  },
  proxy(process.env.AUTH_SERVICE_URL, {
    proxyReqPathResolver: (req) => {
      return `/api/v1/auth${req.url}`;
    },
  }),
);

app.get("/", (req, res) => {
  res.send("Gateway is running");
});

app.listen(PORT, () => {
  console.log(`Gateway is running on port http://localhost:${PORT}`);
});
