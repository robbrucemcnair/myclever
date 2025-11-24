import { getUncachableStripeClient } from './stripeClient';

/**
 * Seed script to create products and prices in Stripe
 * Run this manually: node --import tsx server/seed-products.ts
 */

async function seedProducts() {
  console.log('Creating Stripe products and prices...');
  
  const stripe = await getUncachableStripeClient();

  // Check if Pro Plan already exists
  const existingProducts = await stripe.products.search({
    query: "name:'Goal Pilot Pro'",
  });

  if (existingProducts.data.length > 0) {
    console.log('✓ Goal Pilot Pro already exists:', existingProducts.data[0].id);
    
    // List prices for this product
    const prices = await stripe.prices.list({
      product: existingProducts.data[0].id,
      active: true,
    });
    
    console.log('✓ Existing prices:', prices.data.map(p => ({
      id: p.id,
      amount: p.unit_amount ? p.unit_amount / 100 : 0,
      currency: p.currency,
      interval: p.recurring?.interval
    })));
    
    return;
  }

  // Create Goal Pilot Pro product
  const proProduct = await stripe.products.create({
    name: 'Goal Pilot Pro',
    description: 'Full access to AI-powered business insights and goal tracking',
    metadata: {
      plan_type: 'pro',
      features: 'Connect unlimited tools, AI insights, Priority support',
    },
  });

  console.log('✓ Created product:', proProduct.id, proProduct.name);

  // Create monthly price (£29/month)
  const monthlyPrice = await stripe.prices.create({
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

  console.log('✓ Created monthly price:', monthlyPrice.id, '£29/month with 14-day trial');

  console.log('\n✅ Seed complete! Products and prices created in Stripe.');
  console.log('   Webhooks will automatically sync them to the database.');
  console.log(`\n   Monthly Price ID: ${monthlyPrice.id}`);
  console.log('   Use this Price ID in your checkout flow.\n');
}

seedProducts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  });
