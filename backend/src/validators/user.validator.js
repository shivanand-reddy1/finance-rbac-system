const { body, param, query, validationResult } = require("express-validator");
const { ROLE_VALUES } = require("../utils/roles");
const { USER_STATUS_VALUES } = require("../utils/status");

const handleValidation = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const error = new Error("Validation failed");
  error.statusCode = 400;
  error.errors = result.array().map((item) => ({
    field: item.path,
    message: item.msg,
  }));

  return next(error);
};

const userIdParamValidator = [
  param("id").isMongoId().withMessage("Invalid user id"),
  handleValidation,
];

const listUsersValidator = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("limit must be between 1 and 50"),
  query("search").optional().isString().withMessage("search must be a string"),
  query("sortBy")
    .optional()
    .isIn(["createdAt", "updatedAt", "name", "email", "role", "status"])
    .withMessage("Invalid sortBy value"),
  query("sortOrder")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("sortOrder must be asc or desc"),
  handleValidation,
];

const createUserValidator = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("password")
    .isString()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  body("role").optional().isIn(ROLE_VALUES).withMessage("Invalid role"),
  body("status")
    .optional()
    .isIn(USER_STATUS_VALUES)
    .withMessage("Invalid status"),
  handleValidation,
];

const updateUserValidator = [
  param("id").isMongoId().withMessage("Invalid user id"),
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
  body("role").optional().isIn(ROLE_VALUES).withMessage("Invalid role"),
  body("status")
    .optional()
    .isIn(USER_STATUS_VALUES)
    .withMessage("Invalid status"),
  body("password")
    .not()
    .exists()
    .withMessage("Password update is not allowed in this endpoint"),
  handleValidation,
];

module.exports = {
  userIdParamValidator,
  listUsersValidator,
  createUserValidator,
  updateUserValidator,
};
