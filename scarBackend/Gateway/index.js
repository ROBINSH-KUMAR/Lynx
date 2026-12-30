import dotenv from "dotenv";
dotenv.config();
import cookieParser from "cookie-parser";
import express from "express";
import proxy from "express-http-proxy";
import cors from "cors";
import { verifyJWT } from "./middlewares/verifyJWT.js";
const PORT = process.env.PORT || 8000;
import {proxyWithHeader} from "./utils/proxyWithHeader.js"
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


const publicRoutes = [
  "/google",
  "/google/callback",
  "/refresh-token",
];

app.use(
  "/api/v1/auth",
  (req, res, next) => {
    const path = req.path.replace(/\/+$/, "") || "/";

    console.log("Auth Gateway Path:", path);

    if (publicRoutes.includes(path)) {
      console.log("Public auth route: bypassing JWT");
      return next();
    }

    console.log("Protected auth route: verifying JWT");
    return verifyJWT(req, res, next);
  },
  proxyWithHeader(process.env.AUTH_SERVICE_URL, {
    proxyReqPathResolver: (req) => {
      return `/api/v1/auth${req.url}`;
    },
  })
);

app.use(
  "/api/v1/chat",
  verifyJWT,
  proxyWithHeader(process.env.CHAT_SERVICE_URL, {
    proxyReqPathResolver: (req) => {
      return `/api/v1/chat${req.url}`;
    },
  }),
);
app.use(
  "/api/v1/agent",
  verifyJWT,
  proxyWithHeader(process.env.AGENT_SERVICE_URL, {
    proxyReqPathResolver: (req) => `/api/v1/agent${req.url}`,
  }),
);
app.get("/", (req, res) => {
  res.send("Gateway is running");
});

app.listen(PORT, () => {
  console.log(`Gateway is running on port http://localhost:${PORT}`);
});
