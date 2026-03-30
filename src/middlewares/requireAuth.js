const { AppError } = require('../utils/appError');

/**
 * Requires an authenticated session. For API routes, returns 401 JSON.
 * For HTML routes, redirects to /login preserving the original URL as ?next=.
 */
function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }

  if (req.originalUrl.startsWith('/api/')) {
    return next(new AppError('Authentication required.', 401));
  }

  const destination = encodeURIComponent(req.originalUrl);
  return res.redirect(`/login?next=${destination}`);
}

module.exports = { requireAuth };
