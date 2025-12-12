import "dotenv/config";
import Stripe from "stripe";

const getStripeClient = () => {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecretKey) {
    throw new Error("STRIPE_SECRET_KEY is required");
  }
  return new Stripe(stripeSecretKey, { apiVersion: "2025-04-30.basil" });
};

async function seedNewPricing() {
  console.log("\n🚀 Seeding new pricing structure for myclever AI\n");
  console.log("New pricing: Core $19, Pro $49, Scale $99\n");
  
  const stripe = getStripeClient();

  const currencies = [
    { code: 'usd', symbol: '$', core: 1900, pro: 4900, scale: 9900 },
    { code: 'gbp', symbol: '£', core: 1900, pro: 4900, scale: 9900 },
    { code: 'eur', symbol: '€', core: 1900, pro: 4900, scale: 9900 },
    { code: 'aud', symbol: 'A$', core: 2900, pro: 7900, scale: 15900 },
    { code: 'cad', symbol: 'C$', core: 2500, pro: 6900, scale: 13900 },
  ];

  const results: Record<string, Record<string, { monthly: string; annual: string }>> = {};

  console.log("1. Creating Core product...");
  let coreProduct: Stripe.Product;
  try {
    const existingCore = await stripe.products.search({ query: "name:'myclever AI Core'" });
    if (existingCore.data.length > 0) {
      coreProduct = existingCore.data[0];
      console.log("   ✓ Found existing Core product:", coreProduct.id);
    } else {
      coreProduct = await stripe.products.create({
        name: 'myclever AI Core',
        description: 'For data-connected SMEs getting clarity fast',
        metadata: {
          plan_type: 'core',
          max_goals: '1',
          max_seats: '1',
          data_privacy: 'anonymized_benchmarking',
          features: 'Unlimited tool connections, 1 goal per month, AI action plans, Email summaries',
        },
      });
      console.log("   ✓ Created Core product:", coreProduct.id);
    }
  } catch (e) {
    console.error("   ✗ Error with Core product:", e);
    return;
  }

  console.log("\n2. Creating Pro product...");
  let proProduct: Stripe.Product;
  try {
    const existingPro = await stripe.products.search({ query: "name:'myclever AI Pro'" });
    if (existingPro.data.length > 0) {
      proProduct = existingPro.data[0];
      console.log("   ✓ Found existing Pro product:", proProduct.id);
    } else {
      proProduct = await stripe.products.create({
        name: 'myclever AI Pro',
        description: 'For growing businesses that need privacy and deeper insights',
        metadata: {
          plan_type: 'pro',
          max_goals: '3',
          max_seats: '1',
          data_privacy: 'private',
          features: 'Everything in Core, 3 goals per month, 100% private data, Advanced insights, Priority support',
        },
      });
      console.log("   ✓ Created Pro product:", proProduct.id);
    }
  } catch (e) {
    console.error("   ✗ Error with Pro product:", e);
    return;
  }

  console.log("\n3. Creating Scale product...");
  let scaleProduct: Stripe.Product;
  try {
    const existingScale = await stripe.products.search({ query: "name:'myclever AI Scale'" });
    if (existingScale.data.length > 0) {
      scaleProduct = existingScale.data[0];
      console.log("   ✓ Found existing Scale product:", scaleProduct.id);
    } else {
      scaleProduct = await stripe.products.create({
        name: 'myclever AI Scale',
        description: 'For scaling teams that need throughput and collaboration',
        metadata: {
          plan_type: 'scale',
          max_goals: '10',
          max_seats: '5',
          data_privacy: 'private',
          features: 'Everything in Pro, 10 goals per month, Up to 5 seats, Team collaboration',
        },
      });
      console.log("   ✓ Created Scale product:", scaleProduct.id);
    }
  } catch (e) {
    console.error("   ✗ Error with Scale product:", e);
    return;
  }

  console.log("\n4. Creating prices for each currency...\n");
  
  for (const curr of currencies) {
    console.log(`   Creating ${curr.code.toUpperCase()} prices...`);
    results[curr.code] = { core: { monthly: '', annual: '' }, pro: { monthly: '', annual: '' }, scale: { monthly: '', annual: '' } };

    for (const [plan, product, amount] of [
      ['core', coreProduct, curr.core],
      ['pro', proProduct, curr.pro],
      ['scale', scaleProduct, curr.scale],
    ] as const) {
      try {
        const monthlyPrice = await stripe.prices.create({
          product: product.id,
          unit_amount: amount,
          currency: curr.code,
          recurring: { interval: 'month', trial_period_days: 14 },
          metadata: { display_name: `${plan.charAt(0).toUpperCase() + plan.slice(1)} Monthly` },
        });
        results[curr.code][plan].monthly = monthlyPrice.id;
        console.log(`      ✓ ${plan} monthly: ${monthlyPrice.id}`);

        const annualAmount = amount * 10;
        const annualPrice = await stripe.prices.create({
          product: product.id,
          unit_amount: annualAmount,
          currency: curr.code,
          recurring: { interval: 'year', trial_period_days: 14 },
          metadata: { display_name: `${plan.charAt(0).toUpperCase() + plan.slice(1)} Annual` },
        });
        results[curr.code][plan].annual = annualPrice.id;
        console.log(`      ✓ ${plan} annual: ${annualPrice.id}`);
      } catch (e) {
        console.error(`      ✗ Error creating ${plan} ${curr.code} price:`, e);
      }
    }
  }

  console.log("\n\n📋 Price IDs to update in shared/locales.ts:\n");
  console.log("===============================================\n");
  
  for (const [currency, plans] of Object.entries(results)) {
    console.log(`${currency.toUpperCase()}:`);
    for (const [plan, ids] of Object.entries(plans)) {
      console.log(`  ${plan}:`);
      console.log(`    monthly: '${ids.monthly}'`);
      console.log(`    annual: '${ids.annual}'`);
    }
    console.log();
  }
}

seedNewPricing().catch(console.error);
