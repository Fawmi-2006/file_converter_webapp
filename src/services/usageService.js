const ConversionLog = require('../models/ConversionLog');
const { PLAN_CONFIG } = require('../config/plans');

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

async function isWithinQuota(userId, plan) {
  if (!userId) return true;

  const config = PLAN_CONFIG[plan] || PLAN_CONFIG.free;
  if (config.monthlyConversions === Infinity) return true;

  const used = await getMonthlyUsage(userId);
  return used < config.monthlyConversions;
}

module.exports = { getMonthlyUsage, isWithinQuota };
