const ConversionLog = require('../models/ConversionLog');
const { PLAN_CONFIG } = require('../config/plans');

/**
 * Count successful conversions for a user since the start of the current calendar month.
 * Returns 0 if the DB is unavailable (caller handles the error).
 */
async function getMonthlyUsage(userId) {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  return ConversionLog.countDocuments({
    userId,
    status: 'success',
    createdAt: { $gte: startOfMonth }
  });
}

/**
 * Returns true if the user has not yet hit their monthly conversion limit.
 * Infinity plans always pass. Anonymous users (userId = null) always pass
 * (the rate limiter handles unauthenticated abuse instead).
 */
async function isWithinQuota(userId, plan) {
  if (!userId) return true;

  const config = PLAN_CONFIG[plan] || PLAN_CONFIG.free;
  if (config.monthlyConversions === Infinity) return true;

  const used = await getMonthlyUsage(userId);
  return used < config.monthlyConversions;
}

module.exports = { getMonthlyUsage, isWithinQuota };
