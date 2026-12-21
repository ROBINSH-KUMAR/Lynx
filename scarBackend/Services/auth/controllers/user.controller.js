import { asyncHandler } from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/apiResponse.js";
import { User } from "../models/user.model.js";
import redisClient from "../../../Shared/redis/redis.js";
const generateAccessAndRefreshToken = async (userId, sessionId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const accessToken = user.generateAccessToken(sessionId);
    const refreshToken = user.generateRefreshToken();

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
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };

  return res
    .cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    })
    .cookie("refreshToken", refreshToken, {
      ...cookieOptions,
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

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };

  return res
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .status(200)
    .json(new ApiResponse(200, {}, "User logged out successfully"));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "User fetched successfully"));
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is missing");
  }

  let decodedToken;

  try {
    decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  if (!decodedToken?._id || !decodedToken?.sid) {
    throw new ApiError(401, "Invalid refresh token");
  }

  // 1. Check whether this session still exists
  const sessionData = await redisClient.get(`session:${decodedToken.sid}`);

  if (!sessionData) {
    throw new ApiError(401, "Session expired or logged out");
  }

  const session = JSON.parse(sessionData);

  // 2. Verify session belongs to this user
  if (session.userId !== String(decodedToken._id)) {
    throw new ApiError(401, "Invalid user session");
  }

  // 3. Find user in MongoDB
  const user = await User.findById(decodedToken._id);

  if (!user) {
    throw new ApiError(401, "User not found");
  }

  // 4. Verify refresh token matches the stored token
  if (user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, "Refresh token does not match");
  }

  // 5. Generate new tokens using the SAME session ID
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id,
    decodedToken.sid,
  );

  // 6. Send new cookies
  return res
    .status(200)
    .cookie("accessToken", accessToken, {
      ...options,
      maxAge: 15 * 60 * 1000,
    })
    .cookie("refreshToken", refreshToken, {
      ...options,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .json(new ApiResponse(200, {}, "Access token refreshed successfully"));
});
