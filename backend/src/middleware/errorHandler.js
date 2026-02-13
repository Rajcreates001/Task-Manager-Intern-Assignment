/**
 * Central error handler. Expects err.statusCode or defaults to 500.
 * Validation errors from express-validator: status 400, first error message.
 */
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "ValidationError") {
    const first = Object.values(err.errors)[0];
    message = first?.message || message;
  }
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A user with this email already exists.",
    });
  }
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID format.",
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}
