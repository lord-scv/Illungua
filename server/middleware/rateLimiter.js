const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 30,
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many translation requests. Please wait a moment and try again.'
    }
  },
  standardHeaders: true, // Return rate limit info in headers
  legacyHeaders: false, // Disable old rate limit headers
});

module.exports = limiter;
