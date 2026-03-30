function notConfigured() {
  const err = new Error('Stripe billing is not yet configured. Set STRIPE_SECRET_KEY to enable.');
  err.statusCode = 501;
  return err;
}

async function createCheckoutSession({ userId, plan, successUrl, cancelUrl }) { 
  throw notConfigured();
}

async function handleWebhookEvent(rawBody, signature) { 
  throw notConfigured();
}

async function cancelSubscription(stripeSubscriptionId) { 
  throw notConfigured();
}

async function getCustomerPortalUrl(stripeCustomerId, returnUrl) { 
  throw notConfigured();
}

module.exports = {
  createCheckoutSession,
  handleWebhookEvent,
  cancelSubscription,
  getCustomerPortalUrl
};
