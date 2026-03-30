const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { AppError } = require('../utils/appError');

const BCRYPT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;
const MAX_EMAIL_LENGTH = 254;

async function registerUser({ email, password, displayName }) {
  if (!email || typeof email !== 'string') {
    throw new AppError('Email is required.', 400);
  }
  if (!password || typeof password !== 'string') {
    throw new AppError('Password is required.', 400);
  }

  const trimmedEmail = email.trim().toLowerCase();
  if (trimmedEmail.length > MAX_EMAIL_LENGTH) {
    throw new AppError('Email address is too long.', 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    throw new AppError('Invalid email address.', 400);
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`, 400);
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    throw new AppError('Password is too long.', 400);
  }

  const existing = await User.findOne({ email: trimmedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const safeDisplayName = displayName ? String(displayName).trim().slice(0, 60) : '';

  const user = await User.create({ email: trimmedEmail, passwordHash, displayName: safeDisplayName });
  return user;
}

/**
 * Always runs bcrypt.compare even when no user is found (dummy hash) to prevent
 * timing-based account enumeration attacks.
 */
async function loginUser({ email, password }) {
  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const trimmedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: trimmedEmail }).select('+passwordHash');

  const dummyHash = '$2b$12$invalidhashusedtopreventtimingattacks.donotuse.dummy00';
  const hashToCompare = user ? user.passwordHash : dummyHash;
  const isMatch = await bcrypt.compare(password, hashToCompare);

  if (!user || !isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  return user;
}

/**
 * Writes minimal user data into the session. Only non-sensitive fields — never
 * the password hash or any Stripe credentials.
 */
function populateSession(session, user) {
  session.userId = user._id.toString();
  session.userRole = user.role;
  session.userPlan = user.plan;
  session.userEmail = user.email;
  session.displayName = user.displayName || user.email.split('@')[0];
}

module.exports = { registerUser, loginUser, populateSession };
