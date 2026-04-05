const User = require("../models/user.model");
const { USER_STATUS } = require("../utils/status");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  hashRefreshToken,
} = require("../utils/token");

const toSafeUser = (userDoc) => {
  const user = userDoc.toObject ? userDoc.toObject() : userDoc;
  delete user.password;
  delete user.refreshTokens;
  return user;
};

const getTokenPayload = (user) => ({
  sub: user._id.toString(),
  email: user.email,
  role: user.role,
  status: user.status,
});

const issueTokenPair = (user) => {
  const payload = getTokenPayload(user);
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  const refreshTokenHash = hashRefreshToken(refreshToken);

  return {
    accessToken,
    refreshToken,
    refreshTokenHash,
  };
};

const appendRefreshToken = async (userId, refreshTokenHash) => {
  await User.updateOne(
    { _id: userId },
    {
      $push: {
        refreshTokens: { tokenHash: refreshTokenHash },
      },
    },
  );
};

const registerUser = async ({ name, email, password }) => {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    const error = new Error("User already exists with this email");
    error.statusCode = 409;
    throw error;
  }

  const created = await User.create({ name, email, password });

  const { accessToken, refreshToken, refreshTokenHash } =
    issueTokenPair(created);
  await appendRefreshToken(created._id, refreshTokenHash);

  const safeUser = toSafeUser(created);

  return {
    user: safeUser,
    accessToken,
    refreshToken,
  };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password +refreshTokens",
  );

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (user.status !== USER_STATUS.ACTIVE) {
    const error = new Error("Account is inactive");
    error.statusCode = 403;
    throw error;
  }

  const { accessToken, refreshToken, refreshTokenHash } = issueTokenPair(user);
  await appendRefreshToken(user._id, refreshTokenHash);

  const safeUser = toSafeUser(user);

  return {
    user: safeUser,
    accessToken,
    refreshToken,
  };
};

const refreshSession = async (refreshToken) => {
  let payload;

  try {
    payload = verifyToken(refreshToken, "refresh");
  } catch (err) {
    const error = new Error("Invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }

  const user = await User.findById(payload.sub).select("+refreshTokens");
  if (!user) {
    const error = new Error("Invalid refresh token user");
    error.statusCode = 401;
    throw error;
  }

  if (user.status !== USER_STATUS.ACTIVE) {
    const error = new Error("Account is inactive");
    error.statusCode = 403;
    throw error;
  }

  const incomingHash = hashRefreshToken(refreshToken);
  const matchedToken = user.refreshTokens.find(
    (item) => item.tokenHash === incomingHash,
  );

  if (!matchedToken) {
    // Potential token reuse attack: token verified cryptographically but is unknown to DB.
    await User.updateOne({ _id: user._id }, { $set: { refreshTokens: [] } });

    const error = new Error(
      "Refresh token reuse detected. All sessions invalidated.",
    );
    error.statusCode = 401;
    throw error;
  }

  const {
    accessToken,
    refreshToken: nextRefreshToken,
    refreshTokenHash,
  } = issueTokenPair(user);

  await User.updateOne(
    { _id: user._id },
    {
      $pull: { refreshTokens: { tokenHash: incomingHash } },
    },
  );

  await User.updateOne(
    { _id: user._id },
    {
      $push: { refreshTokens: { tokenHash: refreshTokenHash } },
    },
  );

  return {
    accessToken,
    refreshToken: nextRefreshToken,
  };
};

const logoutSession = async ({ userId, refreshToken }) => {
  const user = await User.findById(userId).select("+refreshTokens");
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const refreshTokenHash = hashRefreshToken(refreshToken);
  await User.updateOne(
    { _id: user._id },
    { $pull: { refreshTokens: { tokenHash: refreshTokenHash } } },
  );
};

module.exports = {
  registerUser,
  loginUser,
  refreshSession,
  logoutSession,
};
