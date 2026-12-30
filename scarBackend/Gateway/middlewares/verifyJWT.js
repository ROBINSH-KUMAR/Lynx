import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import redisClient from "../../Shared/redis/redis.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
  // 1. Get access token
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace(/^Bearer\s+/i, "");

  if (!token) {
    throw new ApiError(401, "Unauthorized request");
  }

  // 2. Verify access token
  const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);


  // 3. Validate JWT payload
  if (!decodedToken?._id || !decodedToken?.sid) {
    throw new ApiError(401, "Invalid access token");
  }

  // 4. Get session from Redis
  const sessionData = await redisClient.get(`session:${decodedToken.sid}`);

  if (!sessionData) {
    throw new ApiError(401, "Session expired or logged out");
  }

  const user = JSON.parse(sessionData);

  // 5. Verify session belongs to authenticated user
  if (user._id !== String(decodedToken._id)) {
    throw new ApiError(401, "Invalid user session");
  }

  // 6. Attach user information
  req.user = {
    _id: user._id,
    fullName: user.fullName,
    userName: user.userName,
    email: user.email,
    avatar: user.avatar,
  };

  // 7. Attach authentication information
  req.auth = {
    sid: decodedToken.sid,
  };

  // 8. Remove client-supplied identity headers
  delete req.headers["x-user-id"];
  delete req.headers["x-user-email"];
  delete req.headers["x-user-name"];
  delete req.headers["x-user-fullname"];
  delete req.headers["x-user-avatar"];
  delete req.headers["x-session-id"];

  // 9. Forward verified identity
  req.headers["x-user-id"] = req.user._id;
  req.headers["x-user-email"] = req.user.email;
  req.headers["x-user-name"] = req.user.userName;
  req.headers["x-user-fullname"] = req.user.fullName;
  req.headers["x-user-avatar"] = req.user.avatar;
  req.headers["x-session-id"] = req.auth.sid;

  next();
});
