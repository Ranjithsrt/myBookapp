import { ApiError } from "../utils/ApiError.js";

export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  const isProduction = process.env.NODE_ENV === "production";

  if (err instanceof ApiError) {
    const { statusCode, message, errors } = err;
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
    });
  }

  if (err.name === "ValidationError") {
    const message = err.errors
      ? Object.values(err.errors)
          .map((val) => val.message)
          .join(", ")
      : err.message;
    return res.status(400).json({
      success: false,
      message: message || "Validation Error",
    });
  }

  if (err.name === "CastError") {
    const castPath = err.path || "";
    const isIdPath = castPath === "_id" || castPath === "id";
    return res.status(400).json({
      success: false,
      message: isIdPath ? "Invalid ID format" : `Invalid value for ${castPath || "field"}`,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      message: `${field} already exists`,
    });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Token expired",
    });
  }

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
  }

  console.error(err);

  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && isProduction
        ? "Something went wrong. Please try again."
        : error.message || "Internal Server Error",
  });
};

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
