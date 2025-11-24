import { getUncachableStripeClient } from './stripeClient';

/**
 * Update Essential plan to £9/month
 * Run: node --import tsx server/seed-essential-9.ts
 */

async function updateEssentialPrice() {
  console.log('Creating new Essential price at £9/month...');
  
  const stripe = await getUncachableStripeClient();

  // Find existing Essential product
  const products = await stripe.products.search({
    query: "name:'Goal Pilot Essential'",
  });

  if (products.data.length === 0) {
    console.error('Essential product not found. Creating new one...');
    const product = await stripe.products.create({
      name: 'Goal Pilot Essential',
      description: 'Perfect for small businesses getting started with AI insights',
      metadata: {
        plan_type: 'essential',
        max_goals: '1',
        data_privacy: 'anonymized_benchmarking',
        features: 'Connect unlimited tools, 1 goal per month, AI insights, Data used for benchmarking (anonymized)',
      },
    });
    
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: 900, // £9.00 in pence
      currency: 'gbp',
      recurring: {
        interval: 'month',
        trial_period_days: 14,
      },
      metadata: {
        display_name: 'Monthly Essential',
      },
    });

    console.log('✓ Created Essential product:', product.id);
    console.log('✓ Created new price:', price.id, '£9/month with 14-day trial');
    console.log(`\n📋 New Essential Price ID: ${price.id}\n`);
    return;
  }

  const productId = products.data[0].id;
  console.log('✓ Found Essential product:', productId);

  // Create new price at £9/month
  const newPrice = await stripe.prices.create({
    product: productId,
    unit_amount: 900, // £9.00 in pence
    currency: 'gbp',
    recurring: {
      interval: 'month',
      trial_period_days: 14,
    },
    metadata: {
      display_name: 'Monthly Essential - £9',
    },
  });

  console.log('✓ Created new Essential price:', newPrice.id, '£9/month with 14-day trial');
  console.log(`\n📋 New Essential Price ID: ${newPrice.id}`);
  console.log('   Update this in your frontend code.\n');
}

updateEssentialPrice()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Failed:', error.message);
    process.exit(1);
  });
