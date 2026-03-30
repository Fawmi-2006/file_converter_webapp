const crypto = require('node:crypto');

function generateCsrfToken(session) {
  if (!session.csrfToken) {
    session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  return session.csrfToken;
}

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
