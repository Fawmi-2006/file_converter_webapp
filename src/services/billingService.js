/**
 * Stripe billing service — placeholder implementation.
 *
 * All functions throw a 501 error until STRIPE_SECRET_KEY is configured
 * and the real Stripe SDK calls are wired in. The User model already holds
 * stripeCustomerId and stripeSubscriptionId, so no schema changes are needed
 * when this service is implemented.
 *
 * To activate: npm install stripe, set STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET
 * in your .env, then replace each function body with real Stripe API calls.
 */

function notConfigured() {
  const err = new Error('Stripe billing is not yet configured. Set STRIPE_SECRET_KEY to enable.');
  err.statusCode = 501;
  return err;
}

/**
 * Create a Stripe Checkout Session for the given plan.
 * @param {{ userId: string, plan: 'pro'|'enterprise', successUrl: string, cancelUrl: string }} opts
 * @returns {Promise<{ url: string }>}
 */
async function createCheckoutSession({ userId, plan, successUrl, cancelUrl }) { // eslint-disable-line no-unused-vars
  throw notConfigured();
}

/**
 * Process an incoming Stripe webhook event (subscription created/updated/deleted).
 * @param {Buffer} rawBody
 * @param {string} signature  Value of the Stripe-Signature header
 */
async function handleWebhookEvent(rawBody, signature) { // eslint-disable-line no-unused-vars
  throw notConfigured();
}

/**
 * Cancel the subscription immediately and downgrade the user to the free plan.
 * @param {string} stripeSubscriptionId
 */
async function cancelSubscription(stripeSubscriptionId) { // eslint-disable-line no-unused-vars
  throw notConfigured();
}

/**
 * Generate a Stripe Customer Portal URL so users can manage their own billing.
 * @param {string} stripeCustomerId
 * @param {string} returnUrl
 * @returns {Promise<{ url: string }>}
 */
async function getCustomerPortalUrl(stripeCustomerId, returnUrl) { // eslint-disable-line no-unused-vars
  throw notConfigured();
}

module.exports = {
  createCheckoutSession,
  handleWebhookEvent,
  cancelSubscription,
  getCustomerPortalUrl
};
