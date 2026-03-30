const { AppError } = require('../utils/appError');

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
