export const getGatewayUser = (req, res, next) => {
  req.user = {
    _id: req.headers["x-user-id"],
    email: req.headers["x-user-email"],
    userName: req.headers["x-user-name"],
    fullName: req.headers["x-user-fullname"],
    avatar: req.headers["x-user-avatar"],
  };

  next();
};