const mongoose = require('mongoose');

/**
 * User schema decisions:
 * - passwordHash is `select: false` — never returned in queries unless explicitly
 *   requested via .select('+passwordHash'), preventing accidental hash leaks.
 * - plan lives here as an enum string; limits live in src/config/plans.js (not DB).
 * - stripeCustomerId / stripeSubscriptionId use sparse indexes because most free
 *   users have null — a sparse index skips null entries, keeping the index small.
 * - isEmailVerified is false by default; wired up when an email flow is added.
 */
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxLength: 254
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    displayName: {
      type: String,
      trim: true,
      maxLength: 60,
      default: ''
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    plan: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'free'
    },
    planActivatedAt: {
      type: Date,
      default: null
    },
    stripeCustomerId: {
      type: String,
      default: null
    },
    stripeSubscriptionId: {
      type: String,
      default: null
    },
    isEmailVerified: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Sparse indexes: only index documents where the field is non-null.
// Free users won't have Stripe IDs, so this keeps the index lean.
userSchema.index({ stripeCustomerId: 1 }, { sparse: true });
userSchema.index({ stripeSubscriptionId: 1 }, { sparse: true });

module.exports = mongoose.model('User', userSchema);
