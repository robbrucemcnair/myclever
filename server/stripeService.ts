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
    // Using stripe.invoices.create with a preview simulation
    const upcomingInvoice = await stripe.invoices.createPreview({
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

  async scheduleDowngrade(subscriptionId: string, newPriceId: string) {
    const stripe = await getUncachableStripeClient();
    
    // Get the current subscription
    const subscription = await stripe.subscriptions.retrieve(subscriptionId) as any;
    
    if (!subscription.items?.data?.[0]) {
      throw new Error('No subscription items found');
    }
    
    const itemId = subscription.items.data[0].id;
    
    // Create a subscription schedule to change the plan at the end of the current period
    // This is a "deferred" change that takes effect at period end
    const schedule = await stripe.subscriptionSchedules.create({
      from_subscription: subscriptionId,
    });
    
    // Get the new price details for the schedule
    const newPrice = await stripe.prices.retrieve(newPriceId);
    
    // Update the schedule to change the plan at the next phase
    const updatedSchedule = await stripe.subscriptionSchedules.update(schedule.id, {
      end_behavior: 'release',
      phases: [
        {
          // Current phase - keep until period end
          items: [{ price: subscription.items.data[0].price.id, quantity: 1 }],
          start_date: subscription.current_period_start,
          end_date: subscription.current_period_end,
        },
        {
          // New phase - starts at period end with new price
          items: [{ price: newPriceId, quantity: 1 }],
          start_date: subscription.current_period_end,
        },
      ],
    });
    
    return {
      scheduleId: updatedSchedule.id,
      currentPeriodEnd: subscription.current_period_end,
      newPriceId,
    };
  }

  async cancelScheduledDowngrade(subscriptionId: string) {
    const stripe = await getUncachableStripeClient();
    
    // Find any active schedule for this subscription
    const schedules = await stripe.subscriptionSchedules.list({
      limit: 10,
    });
    
    // Find schedule associated with this subscription
    const schedule = schedules.data.find((s: any) => 
      s.subscription === subscriptionId && s.status === 'active'
    );
    
    if (schedule) {
      // Release the schedule, keeping the current subscription as-is
      await stripe.subscriptionSchedules.release(schedule.id);
      return { cancelled: true };
    }
    
    return { cancelled: false };
  }

  async cancelScheduleById(scheduleId: string) {
    const stripe = await getUncachableStripeClient();
    
    try {
      // Release the schedule by ID, keeping the current subscription as-is
      await stripe.subscriptionSchedules.release(scheduleId);
      return { cancelled: true };
    } catch (error: any) {
      // If schedule doesn't exist or is already released, treat as success
      if (error.code === 'resource_missing' || error.message?.includes('already released')) {
        return { cancelled: true, alreadyReleased: true };
      }
      throw error;
    }
  }

  async getScheduledChange(subscriptionId: string) {
    const stripe = await getUncachableStripeClient();
    
    const schedules = await stripe.subscriptionSchedules.list({
      limit: 10,
    });
    
    const schedule = schedules.data.find((s: any) => 
      s.subscription === subscriptionId && s.status === 'active'
    );
    
    if (schedule && schedule.phases.length > 1) {
      const nextPhase = schedule.phases[1];
      const nextPriceId = (nextPhase as any).items?.[0]?.price;
      
      if (nextPriceId) {
        const price = await stripe.prices.retrieve(nextPriceId);
        const product = await stripe.products.retrieve(price.product as string);
        
        return {
          hasScheduledChange: true,
          scheduleId: schedule.id,
          effectiveDate: (nextPhase as any).start_date,
          newPriceId: nextPriceId,
          newProductName: product.name,
          newAmount: price.unit_amount || 0,
          currency: price.currency,
        };
      }
    }
    
    return { hasScheduledChange: false };
  }
}

export const stripeService = new StripeService();
