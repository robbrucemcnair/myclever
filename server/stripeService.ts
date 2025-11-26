import { getUncachableStripeClient } from './stripeClient';

export class StripeService {
  async createCustomer(email: string, userId: string) {
    const stripe = await getUncachableStripeClient();
    
    // First, try to find an existing customer with this email
    const existingCustomers = await stripe.customers.list({
      email: email,
      limit: 1,
    });
    
    if (existingCustomers.data.length > 0) {
      // Update metadata if needed and return existing customer
      const existingCustomer = existingCustomers.data[0];
      if (!existingCustomer.metadata?.userId) {
        await stripe.customers.update(existingCustomer.id, {
          metadata: { userId },
        });
      }
      return existingCustomer;
    }
    
    // Create new customer if none exists
    return await stripe.customers.create({
      email,
      metadata: { userId },
    });
  }

  async createCheckoutSession(customerId: string, priceId: string, successUrl: string, cancelUrl: string, userId?: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: userId ? { userId } : undefined,
      subscription_data: {
        trial_period_days: 14,
      },
      payment_method_collection: 'always',
      custom_text: {
        submit: {
          message: 'Your 14-day free trial starts today. You won\'t be charged until the trial ends. Cancel anytime.',
        },
        terms_of_service_acceptance: {
          message: 'I agree to the [Terms of Service](https://goalpilot.ai/terms)',
        },
      },
      consent_collection: {
        terms_of_service: 'required',
      },
    });
  }

  async getCheckoutSession(sessionId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['customer'],
    });
  }

  async createCustomerPortalSession(customerId: string, returnUrl: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
  }
}

export const stripeService = new StripeService();
