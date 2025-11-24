import { getUncachableStripeClient } from './stripeClient';

/**
 * Seed script to create NEW pricing structure
 * Essential: £15/month, 1 goal, data for benchmarking
 * Pro: £29/month, 3 goals, private data
 * 
 * Run this manually: node --import tsx server/seed-products-new.ts
 */

async function seedNewProducts() {
  console.log('Creating new Stripe products and prices...');
  
  const stripe = await getUncachableStripeClient();

  // Create Essential Plan
  console.log('\n1. Creating Essential Plan...');
  const essentialProduct = await stripe.products.create({
    name: 'Goal Pilot Essential',
    description: 'Perfect for small businesses getting started with AI insights',
    metadata: {
      plan_type: 'essential',
      max_goals: '1',
      data_privacy: 'anonymized_benchmarking',
      features: 'Connect unlimited tools, 1 goal per month, AI insights, Data used for benchmarking (anonymized)',
    },
  });

  const essentialPrice = await stripe.prices.create({
    product: essentialProduct.id,
    unit_amount: 1500, // £15.00 in pence
    currency: 'gbp',
    recurring: {
      interval: 'month',
      trial_period_days: 14,
    },
    metadata: {
      display_name: 'Monthly Essential',
    },
  });

  console.log('✓ Created Essential:', essentialProduct.id);
  console.log('✓ Price:', essentialPrice.id, '£15/month with 14-day trial');

  // Create Pro Plan
  console.log('\n2. Creating Pro Plan...');
  const proProduct = await stripe.products.create({
    name: 'Goal Pilot Pro',
    description: 'Full access with private data and up to 3 goals per month',
    metadata: {
      plan_type: 'pro',
      max_goals: '3',
      data_privacy: 'private',
      features: 'Connect unlimited tools, Up to 3 goals per month, AI insights, 100% private data, Priority support',
    },
  });

  const proPrice = await stripe.prices.create({
    product: proProduct.id,
    unit_amount: 2900, // £29.00 in pence
    currency: 'gbp',
    recurring: {
      interval: 'month',
      trial_period_days: 14,
    },
    metadata: {
      display_name: 'Monthly Pro',
    },
  });

  console.log('✓ Created Pro:', proProduct.id);
  console.log('✓ Price:', proPrice.id, '£29/month with 14-day trial');

  console.log('\n✅ Seed complete! New pricing structure created in Stripe.');
  console.log('   Webhooks will automatically sync them to the database.\n');
  console.log('   📋 Price IDs to use:');
  console.log(`   Essential: ${essentialPrice.id}`);
  console.log(`   Pro:       ${proPrice.id}\n`);
}

seedNewProducts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  });
