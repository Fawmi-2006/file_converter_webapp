const { registerUser, loginUser, populateSession } = require('../services/authService');
const { validateCsrfToken } = require('../utils/csrfUtils');

function showLoginPage(req, res) {
  if (req.session.userId) return res.redirect('/');
  const nextUrl = req.query.next || '/';
  res.render('auth/login', { error: null, nextUrl });
}

function showRegisterPage(req, res) {
  if (req.session.userId) return res.redirect('/');
  res.render('auth/register', { error: null });
}

async function handleRegister(req, res) {
  if (!validateCsrfToken(req.session, req.body._csrf)) {
    return res.status(403).render('auth/register', {
      error: 'Invalid request. Please refresh the page and try again.'
    });
  }

  try {
    const { email, password, displayName } = req.body;
    const user = await registerUser({ email, password, displayName });
    // Regenerate session ID to prevent fixation before writing sensitive data.
    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).render('auth/register', { error: 'Registration failed. Please try again.' });
      }
      populateSession(req.session, user);
      res.redirect('/');
    });
  } catch (error) {
    res.status(error.statusCode || 500).render('auth/register', {
      error: error.message || 'Registration failed.'
    });
  }
}

async function handleLogin(req, res) {
  const nextUrl = req.body.next || '/';

  if (!validateCsrfToken(req.session, req.body._csrf)) {
    return res.status(403).render('auth/login', {
      error: 'Invalid request. Please refresh the page and try again.',
      nextUrl
    });
  }

  try {
    const { email, password } = req.body;
    const user = await loginUser({ email, password });

    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).render('auth/login', { error: 'Login failed. Please try again.', nextUrl });
      }
      populateSession(req.session, user);
      // Only redirect to paths on this same origin.
      const safeNext = nextUrl && nextUrl.startsWith('/') ? nextUrl : '/';
      res.redirect(safeNext);
    });
  } catch (error) {
    res.status(error.statusCode || 500).render('auth/login', {
      error: error.message || 'Login failed.',
      nextUrl
    });
  }
}

function handleLogout(req, res) {
  if (!validateCsrfToken(req.session, req.body._csrf)) {
    return res.redirect('/');
  }
  req.session.destroy(() => {
    res.clearCookie('fluxconvert.sid');
    res.redirect('/login');
  });
}

module.exports = { showLoginPage, showRegisterPage, handleRegister, handleLogin, handleLogout };
