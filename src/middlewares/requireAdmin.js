const { AppError } = require('../utils/appError');

/**
 * Requires the session user to have role = 'admin'.
 * For API routes, returns 403 JSON. For HTML routes, redirects to /.
 * Always check authentication first — this middleware does not replace requireAuth.
 */
function requireAdmin(req, res, next) {
  if (req.session && req.session.userRole === 'admin') {
    return next();
  }

  if (req.originalUrl.startsWith('/api/')) {
    return next(new AppError('Forbidden.', 403));
  }

  return res.redirect('/');
}

module.exports = { requireAdmin };
