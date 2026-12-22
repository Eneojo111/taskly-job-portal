import logger from "../utils/logger.js";

/**
 * Handles requests to routes that do not exist.
 */
export const notFound = (req, res, next) => {
  const error = new Error(
    `Route not found: ${req.method} ${req.originalUrl}`
  );

  error.statusCode = 404;

  next(error);
};

/**
 * Centralized global error handler.
 */
const errorHandler = (error, req, res, next) => {
  // Delegate if the response has already started.
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || "Internal Server Error";
  let errors;

  // HANDLE DUPLICATE MONGODB RECORDS
  if (error.code === 11000) {
    statusCode = 409;

    const field = Object.keys(error.keyValue || {})[0];

    message = field
      ? `${field} already exists.`
      : "A record with this information already exists.";
  }

  // HANDLE MONGOOSE VALIDATION ERRORS
  if (error.name === "ValidationError") {
    statusCode = 400;

    errors = Object.values(error.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));

    message = "Validation failed.";
  }

  // HANDLE INVALID MONGODB OBJECT IDS
  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID.";
  }

  // HANDLE INVALID JWT
  if (error.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
  }

  // HANDLE EXPIRED JWT
  if (error.name === "TokenExpiredError") {
    statusCode = 401;
    message =
      "Your authentication token has expired. Please log in again.";
  }

  // HANDLE MULTER FILE UPLOAD ERRORS
  if (error.name === "MulterError") {
    statusCode =
      error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

    message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Uploaded file exceeds the allowed size."
        : error.message;
  }

  // HANDLE INVALID JSON
  if (
    error instanceof SyntaxError &&
    error.status === 400 &&
    "body" in error
  ) {
    statusCode = 400;
    message = "Invalid JSON request body.";
  }

  // HANDLE EXPRESS-VALIDATOR ERRORS
  if (
    typeof error.array === "function" &&
    error.name === "ValidationError"
  ) {
    statusCode = 400;
    errors = error.array().map((item) => ({
      field: item.path || item.param,
      message: item.msg,
    }));

    message = "Request validation failed.";
  }

  // ENSURE VALID HTTP STATUS CODE
  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  const isProduction =
    process.env.NODE_ENV === "production";

  const isServerError = statusCode >= 500;

  // HIDE INTERNAL SERVER DETAILS IN PRODUCTION
  if (isProduction && isServerError) {
    message = "Internal server error.";
    errors = undefined;
  }

  // LOG THE ERROR WITHOUT RECORDING REQUEST BODIES OR TOKENS.
  const logMetadata = {
    method: req.method,
    url: req.originalUrl,
    statusCode,
    ...(req.user?._id
      ? { userId: String(req.user._id) }
      : {}),
  };

  if (isServerError) {
    logger.error(message, {
      ...logMetadata,
      errorName: error.name,
      errorMessage: error.message,
      ...(isProduction ? {} : { stack: error.stack }),
    });
  } else {
    logger.warn(message, logMetadata);
  }

  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  // SHOW STACK TRACE ONLY IN DEVELOPMENT.
  if (!isProduction && error.stack) {
    response.stack = error.stack;
  }

  return res.status(statusCode).json(response);
};

export default errorHandler;

