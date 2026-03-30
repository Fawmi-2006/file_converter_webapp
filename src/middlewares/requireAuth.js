const { AppError } = require('../utils/appError');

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
