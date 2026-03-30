const multer = require('multer');
const { env } = require('../config/env');
const { AppError } = require('../utils/appError');

function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'File too large. Please upload a smaller file.';
    } else {
      message = 'Upload error. Please try again.';
    }
  }

  if (!(err instanceof AppError) && statusCode === 500) {
    console.error(err);
  }

  const payload = {
    success: false,
    message
  };

  if (err.details && env.nodeEnv !== 'production') {
    payload.details = err.details;
  }

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(statusCode).json(payload);
  }

  res.status(statusCode).render('error', {
    statusCode,
    message,
    isProduction: env.nodeEnv === 'production'
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
