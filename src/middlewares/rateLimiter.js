const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');

const conversionRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMinutes * 60 * 1000,
  max: env.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many conversion requests. Please try again later.'
  }
});

const downloadRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many download requests. Please wait and try again.'
  }
});

module.exports = {
  conversionRateLimiter,
  downloadRateLimiter
};
