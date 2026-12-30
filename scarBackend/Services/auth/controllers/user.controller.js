import { asyncHandler } from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/apiResponse.js";
import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import redisClient from "../../../Shared/redis/redis.js";
const options = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
};

const generateAccessAndRefreshToken = async (userId, sessionId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const accessToken = user.generateAccessToken(sessionId);
    const refreshToken = user.generateRefreshToken(sessionId);

    user.refreshToken = refreshToken;

    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(500, "Something went wrong while generating tokens");
  }
};

export const googleAuthCallback = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Google authentication failed");
  }
  const user = req.user;
  const sessionId = crypto.randomUUID();
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    req.user._id,
    sessionId,
  );
  const userData = {
    _id: user._id.toString(),
    fullName: user.fullName,
    userName: user.userName,
    email: user.email,
    avatar: user.avatar,
  };

  await redisClient.set(
    `session:${sessionId}`,
    JSON.stringify(userData),
    "EX",
    7 * 24 * 60 * 60,
  );

  return res
    .cookie("accessToken", accessToken, {
      ...options,
      maxAge: 24 * 60 * 60 * 1000,
    })
    .cookie("refreshToken", refreshToken, {
      ...options,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .redirect(`${process.env.CLIENT_URL}/`);
});

export const logoutUser = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;
  const sessionId = req.auth?.sid;

  // Remove refresh token from MongoDB
  if (incomingRefreshToken) {
    await User.findOneAndUpdate(
      { refreshToken: incomingRefreshToken },
      {
        $unset: { refreshToken: 1 },
      },
    );
  }

  // Delete active Redis session
  if (sessionId) {
    await redisClient.del(`session:${sessionId}`);
  }

  return res
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .status(200)
    .json(new ApiResponse(200, {}, "User logged out successfully"));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized request");
  }

  const user = await User.findById(userId).select("fullName userName email avatar");
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "User fetched successfully"));
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;

  console.log("Cookies received:", Object.keys(req.cookies || {}));
  console.log("Refresh token exists:", !!incomingRefreshToken);

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is missing");
  }

  let decodedToken;

  try {
    decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );

    console.log("JWT verified successfully");
  } catch (error) {
    console.log("JWT error:", error.name, error.message);
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  if (!decodedToken?._id || !decodedToken?.sid) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const sessionData = await redisClient.get(`session:${decodedToken.sid}`);

  if (!sessionData) {
    throw new ApiError(401, "Session expired or logged out");
  }

  const session = JSON.parse(sessionData);
  console.log("Redis session:", session);

  if (String(session._id) !== String(decodedToken._id)) {
    throw new ApiError(401, "Invalid user session");
  }

  const user = await User.findById(decodedToken._id);

  if (!user) {
    throw new ApiError(401, "User not found");
  }

  if (user.refreshToken !== incomingRefreshToken) {
    console.log("Stored refresh token does not match");
    throw new ApiError(401, "Refresh token does not match");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id,
    decodedToken.sid,
  );

  console.log("New tokens generated successfully");

  return res
    .status(200)
    .cookie("accessToken", accessToken, {
      ...options,
      maxAge: 24 * 60 * 60 * 1000,
    })
    .cookie("refreshToken", refreshToken, {
      ...options,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .json(new ApiResponse(200, {}, "Access token refreshed successfully"));
});
