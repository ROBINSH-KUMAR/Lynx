import ApiError from "../utils/ApiError.js";

export const getGatewayUser = (req, res, next) => {
  const userId = req.headers["x-user-id"];

  if (!userId) {
    return next(new ApiError(401, "Unauthorized request"));
  }

  req.user = {
    _id: userId,
    email: req.headers["x-user-email"],
    userName: req.headers["x-user-name"],
    fullName: req.headers["x-user-fullname"],
    avatar: req.headers["x-user-avatar"],
  };

  next();
};