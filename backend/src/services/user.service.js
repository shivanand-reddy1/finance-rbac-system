const User = require("../models/user.model");
const { ROLES } = require("../utils/roles");
const { USER_STATUS } = require("../utils/status");

const sanitizeUser = (userDoc) => {
  const user = userDoc.toObject ? userDoc.toObject() : userDoc;
  delete user.password;
  return user;
};

const listUsers = async ({
  page = 1,
  limit = 10,
  search = "",
  sortBy = "createdAt",
  sortOrder = "desc",
}) => {
  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const sortDirection = sortOrder === "asc" ? 1 : -1;

  const safeSortFields = [
    "createdAt",
    "updatedAt",
    "name",
    "email",
    "role",
    "status",
  ];
  const finalSortBy = safeSortFields.includes(sortBy) ? sortBy : "createdAt";

  const query = {};
  if (search && search.trim()) {
    query.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { email: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .select("_id name email role status createdAt updatedAt")
      .sort({ [finalSortBy]: sortDirection })
      .skip((parsedPage - 1) * parsedLimit)
      .limit(parsedLimit)
      .lean(),
    User.countDocuments(query),
  ]);

  return {
    users,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / parsedLimit)),
    },
  };
};

const getUserById = async (userId) => {
  const user = await User.findById(userId)
    .select("_id name email role status createdAt updatedAt")
    .lean();

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

const createUser = async ({ name, email, password, role, status }) => {
  const existing = await User.findOne({ email: email.toLowerCase() }).lean();
  if (existing) {
    const error = new Error("User already exists with this email");
    error.statusCode = 409;
    throw error;
  }

  const created = await User.create({
    name,
    email,
    password,
    role: role || ROLES.VIEWER,
    status: status || USER_STATUS.ACTIVE,
  });

  return sanitizeUser(created);
};

const updateUser = async (targetUserId, actorUserId, payload) => {
  const user = await User.findById(targetUserId).select(
    "_id name email role status",
  );

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const isSelfUpdate = String(user._id) === String(actorUserId);

  if (isSelfUpdate && payload.role && payload.role !== user.role) {
    const error = new Error("Forbidden: cannot change your own role");
    error.statusCode = 403;
    throw error;
  }

  if (payload.name !== undefined) {
    user.name = payload.name;
  }

  if (payload.role !== undefined) {
    user.role = payload.role;
  }

  if (payload.status !== undefined) {
    user.status = payload.status;
  }

  await user.save();

  return sanitizeUser(user);
};

const deactivateUser = async (targetUserId, actorUserId) => {
  if (String(targetUserId) === String(actorUserId)) {
    const error = new Error("Forbidden: cannot deactivate your own account");
    error.statusCode = 403;
    throw error;
  }

  const user = await User.findById(targetUserId).select(
    "_id name email role status",
  );

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  user.status = USER_STATUS.INACTIVE;
  await user.save();

  return sanitizeUser(user);
};

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deactivateUser,
};
