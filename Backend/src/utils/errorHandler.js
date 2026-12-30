const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;

  // Mongoose bad ids and validation errors are the caller's fault.
  if (!err.statusCode && ["CastError", "ValidationError"].includes(err.name)) {
    statusCode = 400;
  }

  let message = err.message || "Internal Server Error";
  if (statusCode >= 500) {
    // Log the real error; the caller only sees a generic message.
    console.error("Unhandled error:", err);
    message = "Internal Server Error";
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

export { errorHandler };
