const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || "Internal Server Error";

  let errors = [];
  if (Array.isArray(err.errors)) {
    errors = err.errors;
  } else if (err.errors && typeof err.errors === "object") {
    errors = Object.values(err.errors);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

module.exports = errorHandler;
