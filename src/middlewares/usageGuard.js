const { AppError } = require('../utils/appError');
const { isWithinQuota } = require('../services/usageService');
const { PLAN_CONFIG } = require('../config/plans');

/**
 * Checks the authenticated user's monthly conversion quota before allowing
 * a conversion to proceed. Anonymous users are skipped (the rate limiter
 * handles unauthenticated abuse). If the DB is unreachable the guard allows
 * the request through to avoid blocking paying users.
 */
async function usageGuard(req, res, next) {
  const userId = req.session && req.session.userId ? req.session.userId : null;

  // No session — nothing to check here; rate limiter handles abuse.
  if (!userId) return next();

  const plan = req.session.userPlan || 'free';
  const config = PLAN_CONFIG[plan] || PLAN_CONFIG.free;

  // Unlimited plans skip the DB query entirely.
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
    // DB unavailable — degrade gracefully rather than block the conversion.
    console.warn('usageGuard: DB check failed, allowing request:', error.message);
    next();
  }
}

module.exports = { usageGuard };
