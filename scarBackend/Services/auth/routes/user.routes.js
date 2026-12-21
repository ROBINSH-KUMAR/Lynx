
import { Router } from "express";
import passport from "passport";

import {
  googleAuthCallback,
  logoutUser,
  getCurrentUser,
  refreshAccessToken
} from "../controllers/user.controller.js";
import { getGatewayUser } from "../middleware/getGatewayUser.js";
import { verifyJWT } from "../middleware/authentication.middlewares.js";

const router = Router();

// Step 1: Initiate Google OAuth
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

// Step 2: Google OAuth callback
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/login",
  }),
  googleAuthCallback
);

// Get authenticated user
router.get("/me",getGatewayUser, getCurrentUser);

// Logout
router.post("/logout",getGatewayUser, logoutUser);

router.post("/refresh-token",refreshAccessToken)
export default router;
