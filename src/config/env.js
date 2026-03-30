const path = require('path');

function toNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: toNumber(process.env.PORT, 3000),
  baseUrl: process.env.BASE_URL || 'http://localhost:3000',
  maxFileSizeMb: toNumber(process.env.MAX_FILE_SIZE_MB, 15),
  tempFileTtlMinutes: toNumber(process.env.TEMP_FILE_TTL_MINUTES, 20),
  cleanupIntervalMinutes: toNumber(process.env.CLEANUP_INTERVAL_MINUTES, 5),
  rateLimitWindowMinutes: toNumber(process.env.RATE_LIMIT_WINDOW_MINUTES, 15),
  rateLimitMaxRequests: toNumber(process.env.RATE_LIMIT_MAX_REQUESTS, 80),
  trustProxy: process.env.TRUST_PROXY === '1' ? 1 : 0,
  paths: {
    root: path.resolve(__dirname, '..', '..'),
    uploads: path.resolve(__dirname, '..', '..', 'uploads'),
    converted: path.resolve(__dirname, '..', '..', 'converted')
  }
};

env.maxFileSizeBytes = env.maxFileSizeMb * 1024 * 1024;
env.tempFileTtlMs = env.tempFileTtlMinutes * 60 * 1000;

module.exports = { env };
