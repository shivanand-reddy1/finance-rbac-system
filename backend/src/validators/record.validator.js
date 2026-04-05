const { body, param, query, validationResult } = require("express-validator");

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

const amountValidator = body("amount")
  .isFloat({ gt: 0 })
  .withMessage("Amount must be greater than 0");

const typeValidator = body("type")
  .isIn(["income", "expense"])
  .withMessage("Type must be either income or expense");

const categoryValidator = body("category")
  .trim()
  .notEmpty()
  .withMessage("Category is required");

const dateValidator = body("date")
  .isISO8601()
  .withMessage("Date must be a valid date");

const recordIdValidator = [
  param("id").isMongoId().withMessage("Invalid record id"),
  handleValidation,
];

const createRecordValidator = [
  amountValidator,
  typeValidator,
  categoryValidator,
  dateValidator,
  handleValidation,
];

const updateRecordValidator = [
  param("id").isMongoId().withMessage("Invalid record id"),
  body("amount")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than 0"),
  body("type")
    .optional()
    .isIn(["income", "expense"])
    .withMessage("Type must be either income or expense"),
  body("category")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty"),
  body("date").optional().isISO8601().withMessage("Date must be a valid date"),
  handleValidation,
];

const listRecordsValidator = [
  query("type")
    .optional()
    .isIn(["income", "expense"])
    .withMessage("Invalid type filter"),
  query("category")
    .optional()
    .isString()
    .withMessage("Invalid category filter"),
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Invalid startDate filter"),
  query("endDate").optional().isISO8601().withMessage("Invalid endDate filter"),
  handleValidation,
];

module.exports = {
  createRecordValidator,
  listRecordsValidator,
  updateRecordValidator,
  recordIdValidator,
};
