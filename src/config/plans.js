/**
 * Plan configuration — source of truth for all plan limits and feature flags.
 * Lives in code, not in the database, so changes take effect on deploy
 * without any DB migration and without extra round-trips at request time.
 */
const PLAN_CONFIG = {
  free: {
    label: 'Free',
    monthlyConversions: 50,
    maxFileSizeMb: 10,
    features: {
      apiAccess: false,
      priorityQueue: false,
      historyRetentionDays: 7
    }
  },
  pro: {
    label: 'Pro',
    monthlyConversions: 500,
    maxFileSizeMb: 50,
    features: {
      apiAccess: true,
      priorityQueue: false,
      historyRetentionDays: 90
    }
  },
  enterprise: {
    label: 'Enterprise',
    monthlyConversions: Infinity,
    maxFileSizeMb: 200,
    features: {
      apiAccess: true,
      priorityQueue: true,
      historyRetentionDays: 365
    }
  }
};

module.exports = { PLAN_CONFIG };
