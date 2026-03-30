const mongoose = require('mongoose');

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
    timestamps: { createdAt: true, updatedAt: false }
  }
);

conversionLogSchema.index({ userId: 1, createdAt: -1 });

conversionLogSchema.index({ status: 1, createdAt: -1 });

conversionLogSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 90 * 24 * 60 * 60 }
);

module.exports = mongoose.model('ConversionLog', conversionLogSchema);
