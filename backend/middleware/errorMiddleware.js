// Runs when no route matches the requested URL
const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
};

// Central place where every error ends up.
// The frontend reads the "message" field to show errors to the user.
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || "Something went wrong on the server";

  // Mongoose validation failed (for example an invalid email or phone number)
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Invalid MongoDB id in the URL
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid id provided";
  }

  // A unique field (like email) already exists
  if (err.code === 11000) {
    statusCode = 409;
    message = "This value already exists";
  }

  res.status(statusCode).json({
    message,
    // Show the technical details only while developing
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};

module.exports = { notFound, errorHandler };