const path = require('path');

function toNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const nodeEnv = process.env.NODE_ENV || 'development';

const env = {
  nodeEnv,
  port: toNumber(process.env.PORT, 3000),
  baseUrl: process.env.BASE_URL || 'http://localhost:3000',
  maxFileSizeMb: toNumber(process.env.MAX_FILE_SIZE_MB, 15),
  tempFileTtlMinutes: toNumber(process.env.TEMP_FILE_TTL_MINUTES, 20),
  cleanupIntervalMinutes: toNumber(process.env.CLEANUP_INTERVAL_MINUTES, 5),
  rateLimitWindowMinutes: toNumber(process.env.RATE_LIMIT_WINDOW_MINUTES, 15),
  rateLimitMaxRequests: toNumber(process.env.RATE_LIMIT_MAX_REQUESTS, 80),
  trustProxy: process.env.TRUST_PROXY === '1' ? 1 : 0,
  // MongoDB
  mongoUri: process.env.MONGO_URI || 'mongodb+srv://fawmijailabdeen_db_user:cc4gWUQugRsth6fp@cluster0.rs6re9m.mongodb.net/?appName=Cluster0',
  // Sessions — warn loudly if using the dev default in production
  sessionSecret: process.env.SESSION_SECRET || 'dev-secret-change-before-production',
  // Stripe billing (placeholder — not active until STRIPE_SECRET_KEY is set)
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || null,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || null,
  stripePriceIdPro: process.env.STRIPE_PRICE_ID_PRO || null,
  stripePriceIdEnterprise: process.env.STRIPE_PRICE_ID_ENTERPRISE || null,
  paths: {
    root: path.resolve(__dirname, '..', '..'),
    uploads: path.resolve(__dirname, '..', '..', 'uploads'),
    converted: path.resolve(__dirname, '..', '..', 'converted')
  }
};

env.maxFileSizeBytes = env.maxFileSizeMb * 1024 * 1024;
env.tempFileTtlMs = env.tempFileTtlMinutes * 60 * 1000;

module.exports = { env };
