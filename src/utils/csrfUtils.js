const crypto = require('node:crypto');

/**
 * Returns the session's CSRF token, generating one if it doesn't exist yet.
 * The session write here causes express-session to persist the session even
 * for unauthenticated users (acceptable overhead for CSRF protection on forms).
 */
function generateCsrfToken(session) {
  if (!session.csrfToken) {
    session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  return session.csrfToken;
}

/**
 * Constant-time comparison of the session token against the submitted token.
 * Prevents timing-based bypass of the CSRF check.
 */
function validateCsrfToken(session, submittedToken) {
  if (!session.csrfToken || !submittedToken || typeof submittedToken !== 'string') {
    return false;
  }
  try {
    const expected = Buffer.from(session.csrfToken, 'hex');
    const provided = Buffer.from(submittedToken, 'hex');
    if (expected.length === 0 || expected.length !== provided.length) return false;
    return crypto.timingSafeEqual(expected, provided);
  } catch {
    return false;
  }
}

module.exports = { generateCsrfToken, validateCsrfToken };
