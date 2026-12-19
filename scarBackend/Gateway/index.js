import dotenv from "dotenv";
dotenv.config();

import express from "express";
import proxy from "express-http-proxy";

const PORT = process.env.PORT || 8000;

const app = express();

app.use(
  "/api/v1/auth",
  proxy(process.env.AUTH_SERVICE_URL, {
    proxyReqPathResolver: (req) => {
      return `/api/v1/auth${req.url}`;
    },
  })
);

app.get("/", (req, res) => {
  res.send("Gateway is running");
});

app.listen(PORT, () => {
  console.log(`Gateway is running on port http://localhost:${PORT}`);
});
