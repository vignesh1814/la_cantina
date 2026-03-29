module.exports.errorHandler = function (err, req, res, next) {
  let status = err.statusCode || err.status || 500;
  let message = err.message || 'Internal Server Error';
  let details;

  if (err.name === 'ValidationError') {
    status = 422;
    details = Object.values(err.errors || {}).map((error) => error.message);
    message = message || 'Validation failed';
  }

  if (err.code === 11000) {
    status = 409;
    const keys = Object.keys(err.keyValue || {}).join(', ');
    message = `Duplicate field value entered: ${keys}`;
  }

  if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid token. Please log in again.';
  }

  if (err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Session expired. Please log in again.';
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  const payload = { error: message };
  if (details) payload.details = details;
  if (process.env.NODE_ENV !== 'production') payload.stack = err.stack;

  res.status(status).json(payload);
};
