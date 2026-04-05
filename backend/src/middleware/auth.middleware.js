const User = require("../models/user.model");
const { USER_STATUS } = require("../utils/status");
const { verifyToken } = require("../utils/token");

const authMiddleware = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization || "";
    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
      const error = new Error("Unauthorized: access token is required");
      error.statusCode = 401;
      return next(error);
    }

    const payload = verifyToken(token, "access");

    if (!payload.sub || !payload.email || !payload.role) {
      const error = new Error("Unauthorized: invalid token payload");
      error.statusCode = 401;
      return next(error);
    }

    const user = await User.findById(payload.sub).select("_id status");
    if (!user) {
      const error = new Error("Unauthorized: user not found");
      error.statusCode = 401;
      return next(error);
    }

    if (user.status !== USER_STATUS.ACTIVE) {
      const error = new Error("Unauthorized: user is inactive");
      error.statusCode = 401;
      return next(error);
    }

    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
    return next();
  } catch (err) {
    const error = new Error("Unauthorized: invalid or expired token");
    error.statusCode = 401;
    return next(error);
  }
};

module.exports = authMiddleware;
