import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import redisClient from "../../../Shared/redis/redis.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace(/^Bearer\s+/i, "");

  if (!token) {
    throw new ApiError(401, "Unauthorized request");
  }

  const decodedToken = jwt.verify(
    token,
    process.env.ACCESS_TOKEN_SECRET
  );



  if (!decodedToken?._id || !decodedToken?.sid) {
    throw new ApiError(401, "Invalid access token");
  }

  const sessionData = await redisClient.get(
    `session:${decodedToken.sid}`
  );

  if (!sessionData) {
    throw new ApiError(401, "Session expired or logged out");
  }

  const user = JSON.parse(sessionData);

  if (user._id !== String(decodedToken._id)) {
    throw new ApiError(401, "Invalid user session");
  }

  req.user = {
    _id: user._id,
    fullName: user.fullName,
    userName: user.userName,
    email: user.email,
    avatar: user.avatar,
  };

  req.auth = {
    sid: decodedToken.sid,
  };

  next();
});