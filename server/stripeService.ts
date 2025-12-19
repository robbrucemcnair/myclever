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
          message: 'I agree to the [Terms of Service](https://myclever.ai/terms)',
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

  async getCustomerSubscription(customerId: string) {
    const stripe = await getUncachableStripeClient();
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: 'all',
      limit: 1,
      expand: ['data.items.data.price'],
    });
    
    if (subscriptions.data.length === 0) {
      return null;
    }
    
    const subscription = subscriptions.data[0] as any;
    const item = subscription.items.data[0];
    const price = item.price;
    
    // Fetch product separately to avoid expansion depth limit
    const product = await stripe.products.retrieve(price.product as string);
    
    return {
      id: subscription.id,
      status: subscription.status,
      currentPeriodEnd: subscription.current_period_end,
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      priceId: price.id,
      productId: product.id,
      productName: product.name,
      interval: price.recurring?.interval || 'month',
      amount: price.unit_amount || 0,
      currency: price.currency,
      itemId: item.id,
    };
  }

  async previewSubscriptionUpdate(subscriptionId: string, newPriceId: string) {
    const stripe = await getUncachableStripeClient();
    
    // Get the current subscription to find the item
    const subscription = await stripe.subscriptions.retrieve(subscriptionId) as any;
    
    // Guard against empty subscription items
    if (!subscription.items?.data?.[0]) {
      throw new Error('No subscription items found');
    }
    
    const currentItem = subscription.items.data[0];
    const itemId = currentItem.id;
    const quantity = currentItem.quantity ?? 1;
    
    // Preview the upcoming invoice with the subscription change
    // Using type assertion since Stripe types may not include all parameters
    const upcomingInvoice = await (stripe.invoices as any).createPreview({
      customer: subscription.customer as string,
      subscription: subscriptionId,
      subscription_details: {
        items: [{ id: itemId, price: newPriceId, quantity }],
        proration_behavior: 'create_prorations',
      },
    });
    
    // Calculate proration details from invoice lines
    const prorationLines = upcomingInvoice.lines.data.filter((line: any) => line.proration);
    const prorationAmount = prorationLines.reduce((sum: number, line: any) => sum + line.amount, 0);
    
    // Get the new recurring amount
    const newPrice = await stripe.prices.retrieve(newPriceId);
    const newProduct = await stripe.products.retrieve(newPrice.product as string);
    
    return {
      immediateCharge: prorationAmount > 0 ? prorationAmount : 0,
      credit: prorationAmount < 0 ? Math.abs(prorationAmount) : 0,
      newMonthlyAmount: newPrice.unit_amount || 0,
      newProductName: newProduct.name,
      interval: newPrice.recurring?.interval || 'month',
      currency: upcomingInvoice.currency,
      nextBillingDate: subscription.current_period_end,
    };
  }

  async updateSubscription(subscriptionId: string, newPriceId: string) {
    const stripe = await getUncachableStripeClient();
    
    // Get the current subscription to find the item
    const subscription = await stripe.subscriptions.retrieve(subscriptionId) as any;
    
    // Guard against empty subscription items
    if (!subscription.items?.data?.[0]) {
      throw new Error('No subscription items found');
    }
    
    const itemId = subscription.items.data[0].id;
    
    // Update the subscription with the new price
    const updatedSubscription = await stripe.subscriptions.update(subscriptionId, {
      items: [{ id: itemId, price: newPriceId }],
      proration_behavior: 'create_prorations',
      payment_behavior: 'pending_if_incomplete',
    }) as any;
    
    return {
      id: updatedSubscription.id,
      status: updatedSubscription.status,
      currentPeriodEnd: updatedSubscription.current_period_end,
    };
  }
}

export const stripeService = new StripeService();
