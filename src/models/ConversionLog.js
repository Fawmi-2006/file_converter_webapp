const mongoose = require('mongoose');

/**
 * ConversionLog schema decisions:
 * - Append-only: no updatedAt, no deletes by application code.
 *   Usage quotas are derived by counting documents — immutability prevents gaming.
 * - userId is nullable (null = anonymous conversion). Anonymous conversions are
 *   still logged for admin analytics but don't count against any user's quota.
 * - planAtTime snapshots the user's plan at conversion time for billing audits
 *   without needing to join the User collection later.
 * - TTL index at 90 days auto-expires old entries; the value is configurable via env.
 * - Compound index { userId, createdAt } covers both history pagination (DESC)
 *   and the monthly quota count query ($gte: startOfMonth).
 */
const conversionLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    conversionType: {
      type: String,
      required: true
    },
    inputFilename: {
      type: String,
      default: ''
    },
    inputMimeType: {
      type: String,
      default: ''
    },
    inputSizeBytes: {
      type: Number,
      default: 0
    },
    outputSizeBytes: {
      type: Number,
      default: null
    },
    durationMs: {
      type: Number,
      default: null
    },
    status: {
      type: String,
      enum: ['success', 'failed'],
      required: true
    },
    errorMessage: {
      type: String,
      default: null,
      maxLength: 500
    },
    ipAddress: {
      type: String,
      default: ''
    },
    userAgent: {
      type: String,
      default: '',
      maxLength: 300
    },
    planAtTime: {
      type: String,
      default: 'anonymous'
    }
  },
  {
    // Only createdAt; this is an append-only audit log.
    timestamps: { createdAt: true, updatedAt: false }
  }
);

// User history, newest-first, also covers the monthly quota countDocuments range query.
conversionLogSchema.index({ userId: 1, createdAt: -1 });

// Admin failure-rate dashboard: filter by status + time window.
conversionLogSchema.index({ status: 1, createdAt: -1 });

// Auto-expire documents after the configured retention period (default 90 days).
// To change, set LOG_RETENTION_DAYS in env and update env.js accordingly.
conversionLogSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 90 * 24 * 60 * 60 }
);

module.exports = mongoose.model('ConversionLog', conversionLogSchema);
