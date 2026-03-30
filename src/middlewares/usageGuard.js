const { AppError } = require('../utils/appError');
const { isWithinQuota } = require('../services/usageService');
const { PLAN_CONFIG } = require('../config/plans');

async function usageGuard(req, res, next) {
  const userId = req.session && req.session.userId ? req.session.userId : null;

  if (!userId) return next();

  const plan = req.session.userPlan || 'free';
  const config = PLAN_CONFIG[plan] || PLAN_CONFIG.free;

  if (config.monthlyConversions === Infinity) return next();

  try {
    const allowed = await isWithinQuota(userId, plan);
    if (!allowed) {
      return next(
        new AppError(
          `Monthly limit of ${config.monthlyConversions} conversions reached for your ${config.label} plan. Upgrade to continue.`,
          429
        )
      );
    }
    next();
  } catch (error) {
    console.warn('usageGuard: DB check failed, allowing request:', error.message);
    next();
  }
}

module.exports = { usageGuard };
