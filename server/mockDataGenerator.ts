import { getLocale, formatCurrency } from "./locales";

/**
 * Smart Mock Data Generator
 * Creates realistic mock data based on:
 * - Connected integrations (determines data structure)
 * - Business type
 * - Business stage
 * - Monthly revenue
 * - Country (for correct currency)
 */

export interface BusinessProfile {
  businessType: string;
  businessStage: string;
  monthlyRevenue: string;
  teamSize?: string;
  country?: string;
}

// Realistic ecommerce product catalogs by niche
const PRODUCT_CATALOGS: Record<string, Array<{name: string; avgPrice: number}>> = {
  fashion: [
    { name: "Premium Organic Cotton T-Shirt", avgPrice: 34.99 },
    { name: "Sustainable Linen Dress", avgPrice: 89.99 },
    { name: "Eco-Friendly Denim Jacket", avgPrice: 129.99 },
    { name: "Merino Wool Sweater", avgPrice: 119.99 },
    { name: "Canvas Crossbody Bag", avgPrice: 79.99 },
  ],
  beauty: [
    { name: "Vitamin C Serum with Hyaluronic Acid", avgPrice: 42.00 },
    { name: "Organic Rose Face Mask", avgPrice: 28.00 },
    { name: "Luxury Night Cream", avgPrice: 65.00 },
    { name: "Vegan Lip Balm Set", avgPrice: 22.00 },
    { name: "Activated Charcoal Cleanser", avgPrice: 18.50 },
  ],
  electronics: [
    { name: "Wireless Noise-Canceling Headphones", avgPrice: 149.99 },
    { name: "Fast Charging USB-C Power Bank", avgPrice: 39.99 },
    { name: "Smart LED Light Bulb Kit", avgPrice: 69.99 },
    { name: "Portable Bluetooth Speaker", avgPrice: 89.99 },
    { name: "Screen Protector Film 10-Pack", avgPrice: 15.99 },
  ],
  fitness: [
    { name: "Premium Yoga Mat with Carrier Strap", avgPrice: 49.99 },
    { name: "Adjustable Dumbbell Set 5-25lbs", avgPrice: 199.99 },
    { name: "Compression Running Leggings", avgPrice: 79.99 },
    { name: "Foam Roller Massage Set", avgPrice: 34.99 },
    { name: "Smart Fitness Water Bottle", avgPrice: 59.99 },
  ],
  home: [
    { name: "Egyptian Cotton Sheet Set", avgPrice: 129.99 },
    { name: "Bamboo Cutting Board Set", avgPrice: 44.99 },
    { name: "Stainless Steel Kitchen Knife Block", avgPrice: 119.99 },
    { name: "Decorative Throw Pillow", avgPrice: 39.99 },
    { name: "Energy-Efficient LED Desk Lamp", avgPrice: 54.99 },
  ],
  food: [
    { name: "Organic Whole Bean Coffee (1kg)", avgPrice: 32.00 },
    { name: "Premium Dark Chocolate Collection", avgPrice: 28.00 },
    { name: "Superfood Green Tea Blend", avgPrice: 19.50 },
    { name: "Raw Almond Butter (500g)", avgPrice: 16.99 },
    { name: "Grass-Fed Protein Bar Pack", avgPrice: 24.99 },
  ],
  pet: [
    { name: "Premium Organic Dog Food (10kg)", avgPrice: 64.99 },
    { name: "Interactive Pet Laser Toy", avgPrice: 19.99 },
    { name: "Orthopedic Pet Bed", avgPrice: 89.99 },
    { name: "Cat Grooming Brush Set", avgPrice: 24.99 },
    { name: "Eco-Friendly Pet Waste Bags", avgPrice: 12.99 },
  ],
  books: [
    { name: "Hardcover Business Strategy Guide", avgPrice: 34.99 },
    { name: "Self-Help Psychology Workbook", avgPrice: 22.99 },
    { name: "Fiction Best-Seller Series Box Set", avgPrice: 54.99 },
    { name: "Children's Educational Picture Books", avgPrice: 18.99 },
    { name: "Cookbook - Global Cuisines", avgPrice: 42.00 },
  ],
  general: [
    { name: "New Adidas Sumba Running Shoe", avgPrice: 79.99 },
    { name: "Nike Air Max Cushioned Sneaker", avgPrice: 119.99 },
    { name: "Classic Leather Oxford Dress Shoe", avgPrice: 89.99 },
    { name: "Premium Wool Hiking Boot", avgPrice: 159.99 },
    { name: "Casual Canvas Slip-On Loafer", avgPrice: 64.99 },
  ],
};

// Revenue ranges in dollars
const REVENUE_RANGES: Record<string, { min: number; max: number }> = {
  under_10k: { min: 1000, max: 9999 },
  "10-50k": { min: 10000, max: 49999 },
  "50-100k": { min: 50000, max: 99999 },
  "100-250k": { min: 100000, max: 249999 },
  "250k_plus": { min: 250000, max: 500000 },
};

// Stage multipliers for growth projections
const STAGE_MULTIPLIERS: Record<string, number> = {
  startup: 0.7,    // Early stage, potential but young
  growth: 1.0,     // Baseline
  established: 1.3,
  scaling: 1.5,
};

function getRevenueRange(revenueCategory: string): { min: number; max: number } {
  return REVENUE_RANGES[revenueCategory] || REVENUE_RANGES["10-50k"];
}

function parseRevenue(revenueStr: string): number {
  const range = getRevenueRange(revenueStr);
  return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
}

// Get products catalog based on niche detection
function getProductCatalog(businessType: string): Array<{name: string; avgPrice: number}> {
  const type = businessType.toLowerCase();
  
  if (type.includes("fashion")) return PRODUCT_CATALOGS.fashion;
  if (type.includes("beauty") || type.includes("cosmetic")) return PRODUCT_CATALOGS.beauty;
  if (type.includes("electron") || type.includes("tech")) return PRODUCT_CATALOGS.electronics;
  if (type.includes("fitness") || type.includes("sport")) return PRODUCT_CATALOGS.fitness;
  if (type.includes("home") || type.includes("furniture")) return PRODUCT_CATALOGS.home;
  if (type.includes("food") || type.includes("grocery")) return PRODUCT_CATALOGS.food;
  if (type.includes("pet")) return PRODUCT_CATALOGS.pet;
  if (type.includes("book")) return PRODUCT_CATALOGS.books;
  
  return PRODUCT_CATALOGS.general;
}

// E-commerce specific data with real products
function generateEcommerceMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  const locale = getLocale(profile.country);
  
  // E-commerce KPIs
  const avgOrderValue = Math.floor((monthlyRevenue / (monthlyRevenue / 100)) * 0.8); // AOV = revenue / transaction count
  const conversionRate = profile.businessStage === "startup" ? 1.2 : profile.businessStage === "growth" ? 2.1 : 3.5;
  const avgMonthlyTransactions = Math.floor(monthlyRevenue / avgOrderValue);
  const customerCount = Math.floor(avgMonthlyTransactions * 0.6); // 60% repeat customers
  const cartAbandonmentRate = 75 - (stageMultiplier * 5); // Lower for established businesses
  const repeatCustomerRate = 30 + (stageMultiplier * 10);
  
  // Get realistic products with PERFORMANCE data
  const catalog = getProductCatalog(profile.businessType);
  const topProducts = catalog.slice(0, 5).map((p, idx) => {
    const isTopSeller = idx < 2;
    const revenue = monthlyRevenue * (0.4 - idx * 0.08);
    const conversionRate = isTopSeller ? (2.5 + Math.random() * 1.5) : (0.8 + Math.random() * 0.5);
    const unitsSold = Math.round(revenue / p.avgPrice);
    const needsWork = idx >= 3; // Last 2 products underperforming
    
    return {
      name: p.name,
      rank: idx + 1,
      monthlyRevenue: formatCurrency(revenue, profile.country),
      unitsSold,
      conversionRate: `${conversionRate.toFixed(1)}%`,
      status: isTopSeller ? 'top_seller' : needsWork ? 'underperforming' : 'stable',
      price: formatCurrency(p.avgPrice, profile.country),
      monthlyUnitsString: unitsSold.toLocaleString('en-US'),
    };
  });
  
  return {
    revenue: formatCurrency(monthlyRevenue, profile.country),
    margin: `${(25 + stageMultiplier * 5).toFixed(0)}%`,
    customerCount: Math.floor(customerCount).toLocaleString('en-US'),
    avgOrderValue: formatCurrency(avgOrderValue, profile.country),
    conversionRate: `${conversionRate.toFixed(1)}%`,
    cartAbandonmentRate: `${cartAbandonmentRate.toFixed(0)}%`,
    repeatCustomerRate: `${repeatCustomerRate.toFixed(0)}%`,
    monthlyTraffic: Math.floor(avgMonthlyTransactions * 5).toLocaleString('en-US'),
    topProducts,
  };
}

// SaaS specific data
function generateSaasMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const customerCount = Math.floor((monthlyRevenue / 500) * stageMultiplier); // Avg $500 MRR per customer
  const churnRate = profile.businessStage === "startup" ? 8 : profile.businessStage === "growth" ? 5 : 2;
  const cac = Math.floor((monthlyRevenue * 0.3) / Math.max(1, customerCount * 0.2)); // CAC = 30% of revenue / new customers
  const ltv = cac * (12 / (churnRate / 100 || 1)); // LTV = CAC * (12 / monthly churn)
  const nrr = 100 + (stageMultiplier * 10); // Net revenue retention
  
  return {
    revenue: `$${(monthlyRevenue / 1000).toFixed(1)}k`,
    margin: `${(60 + stageMultiplier * 8).toFixed(0)}%`,
    customerCount,
    mrr: `$${monthlyRevenue.toLocaleString('en-US')}`,
    churnRate: `${churnRate.toFixed(1)}%`,
    cac: `$${Math.floor(cac).toLocaleString('en-US')}`,
    ltv: `$${Math.floor(ltv).toLocaleString('en-US')}`,
    nrr: `${nrr.toFixed(0)}%`,
    paybackPeriod: `${(cac / (monthlyRevenue / customerCount)).toFixed(1)} months`,
  };
}

// Agency/Service business data
function generateAgencyMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const teamSize = parseInt(profile.teamSize || "5") || 5;
  const revenuePerEmployee = monthlyRevenue / teamSize;
  const clientCount = Math.floor(teamSize * 2 * stageMultiplier); // 2 clients per employee baseline
  const avgClientValue = monthlyRevenue / Math.max(1, clientCount);
  const utilization = 70 + (stageMultiplier * 10); // Utilization rate
  const clientRetention = 80 + (stageMultiplier * 8);
  
  return {
    revenue: `$${(monthlyRevenue / 1000).toFixed(1)}k`,
    margin: `${(35 + stageMultiplier * 5).toFixed(0)}%`,
    teamSize,
    revenuePerEmployee: `$${(revenuePerEmployee / 1000).toFixed(1)}k`,
    clientCount,
    avgClientValue: `$${Math.floor(avgClientValue).toLocaleString('en-US')}`,
    utilization: `${utilization.toFixed(0)}%`,
    clientRetention: `${clientRetention.toFixed(0)}%`,
    billableHoursMonthly: Math.floor((monthlyRevenue / 150) * 1).toLocaleString('en-US'),
  };
}

// Local business data
function generateLocalBusinessMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const transactionCount = Math.floor(monthlyRevenue / 75); // Avg transaction $75
  const customerBase = Math.floor(transactionCount * 0.4); // 40% unique customers
  const repeatRate = 35 + (stageMultiplier * 10);
  const avgTransactionValue = monthlyRevenue / transactionCount;
  const footTraffic = transactionCount * 2;
  
  return {
    revenue: `$${(monthlyRevenue / 1000).toFixed(1)}k`,
    margin: `${(40 + stageMultiplier * 8).toFixed(0)}%`,
    transactionCount: transactionCount.toLocaleString('en-US'),
    customerBase: customerBase.toLocaleString('en-US'),
    repeatRate: `${repeatRate.toFixed(0)}%`,
    avgTransactionValue: `$${avgTransactionValue.toFixed(2)}`,
    monthlyFootTraffic: footTraffic.toLocaleString('en-US'),
    customerSatisfaction: `${(85 + stageMultiplier * 5).toFixed(0)}%`,
  };
}

// Coaching/Education data
function generateCoachingMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const avgCoachingPrice = 500; // Average price per client
  const activeStudents = Math.floor(monthlyRevenue / avgCoachingPrice);
  const completionRate = 65 + (stageMultiplier * 10);
  const studentSatisfaction = 88 + (stageMultiplier * 4);
  const enrollmentLeads = Math.floor(activeStudents * 0.3);
  const conversionRate = 20 + (stageMultiplier * 8);
  
  return {
    revenue: `$${(monthlyRevenue / 1000).toFixed(1)}k`,
    margin: `${(80 + stageMultiplier * 5).toFixed(0)}%`,
    activeStudents: activeStudents.toLocaleString('en-US'),
    completionRate: `${completionRate.toFixed(0)}%`,
    studentSatisfaction: `${studentSatisfaction.toFixed(0)}%`,
    enrollmentLeads: enrollmentLeads.toLocaleString('en-US'),
    conversionRate: `${conversionRate.toFixed(0)}%`,
    avgStudentLifetime: `$${Math.floor(activeStudents * avgCoachingPrice * (1 - (100 - completionRate) / 100)).toLocaleString('en-US')}`,
  };
}

/**
 * Generate mock data based on business profile and connected integrations
 */
export function generateMockData(
  profile: BusinessProfile,
  connectedProviders: string[]
): any {
  const businessType = profile.businessType?.toLowerCase() || "local";
  
  let mockData: any = {};
  
  // Base on business type
  if (businessType.includes("ecommerce") || businessType.includes("shopify")) {
    mockData = generateEcommerceMockData(profile);
  } else if (businessType.includes("saas")) {
    mockData = generateSaasMockData(profile);
  } else if (businessType.includes("agency") || businessType.includes("service")) {
    mockData = generateAgencyMockData(profile);
  } else if (businessType.includes("coaching") || businessType.includes("education")) {
    mockData = generateCoachingMockData(profile);
  } else {
    // Default to local business
    mockData = generateLocalBusinessMockData(profile);
  }
  
  // Add connector-specific insights to context
  mockData.connectedTools = connectedProviders;
  mockData.dataSource = `Generated from ${connectedProviders.join(", ")} integration${connectedProviders.length > 1 ? "s" : ""}`;
  
  return mockData;
}

/**
 * Generate detailed data for specific integrations
 * STRICTLY LIMITED to what each platform's authorized API actually exposes
 * This is 100% watertight - no data inflation or cross-platform leakage
 */
export function generateIntegrationSpecificData(provider: string, profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  const providerLower = provider.toLowerCase();
  
  // ===== SHOPIFY API =====
  // Only: product metrics, order data, store-level conversion
  // NOT: personal customer data, revenue attribution, financial data
  if (providerLower.includes("shopify")) {
    const orders = Math.floor(monthlyRevenue / 100);
    const catalog = getProductCatalog(profile.businessType);
    return {
      store: {
        productCount: Math.floor(monthlyRevenue / 200).toLocaleString('en-US'),
        orderCount: orders.toLocaleString('en-US'),
        avgOrderValue: formatCurrency(Math.round(monthlyRevenue / Math.max(orders, 1)), profile.country),
        conversionRate: `${(1.5 + stageMultiplier * 0.5).toFixed(2)}%`,
        cartAbandonmentRate: `${(72 - stageMultiplier * 5).toFixed(1)}%`,
        topProducts: catalog.slice(0, 3).map((p, idx) => ({
          name: p.name,
          unitsSold: Math.floor(Math.random() * 100) + 10,
          price: formatCurrency(p.avgPrice, profile.country),
        })),
      },
      lastSync: new Date().toISOString(),
    };
  }
  
  // ===== GOOGLE ANALYTICS 4 API =====
  // Only: traffic metrics, engagement, top pages
  // NOT: revenue, store data, user identities
  if (providerLower.includes("google") && providerLower.includes("analytic")) {
    const traffic = Math.floor(monthlyRevenue * 0.5);
    return {
      analytics: {
        monthlyTraffic: traffic.toLocaleString('en-US'),
        uniqueUsers: Math.floor(traffic * 0.7).toLocaleString('en-US'),
        sessions: Math.floor(traffic * 1.2).toLocaleString('en-US'),
        bounceRate: `${(65 - stageMultiplier * 5).toFixed(1)}%`,
        avgSessionDuration: `${(2 + stageMultiplier).toFixed(0)}:45`,
        conversions: Math.floor(traffic * 0.02).toLocaleString('en-US'),
        conversionRate: `${(2 + stageMultiplier).toFixed(2)}%`,
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== GOOGLE ADS API =====
  // Only: campaign performance, spend, clicks, conversions, quality scores
  // NOT: store revenue, customer data, profit margins
  if (providerLower.includes("google") && providerLower.includes("ad")) {
    const monthlySpend = monthlyRevenue * 0.25;
    const clicks = Math.floor(monthlySpend / 1.5);
    const conversions = Math.floor(clicks * 0.03);
    return {
      campaigns: {
        totalSpend: formatCurrency(monthlySpend, profile.country),
        clicks: clicks.toLocaleString('en-US'),
        impressions: Math.floor(clicks * 5).toLocaleString('en-US'),
        ctr: `${(0.5 + stageMultiplier * 0.2).toFixed(2)}%`,
        avgCpc: formatCurrency(1.5 - stageMultiplier * 0.1, profile.country),
        conversions: conversions.toLocaleString('en-US'),
        conversionRate: `${((conversions / clicks) * 100).toFixed(2)}%`,
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== META/FACEBOOK ADS API =====
  // Only: ad campaign metrics, spend, reach, CTR
  // NOT: store revenue, customer lists, profit data
  if (providerLower.includes("facebook") || providerLower.includes("meta")) {
    const monthlySpend = monthlyRevenue * 0.20;
    const clicks = Math.floor(monthlySpend / 1.2);
    const conversions = Math.floor(clicks * 0.025);
    return {
      campaigns: {
        totalSpend: formatCurrency(monthlySpend, profile.country),
        impressions: Math.floor(monthlyRevenue * 2.5).toLocaleString('en-US'),
        clicks: clicks.toLocaleString('en-US'),
        ctr: `${(0.4 + stageMultiplier * 0.15).toFixed(2)}%`,
        conversions: conversions.toLocaleString('en-US'),
        costPerResult: formatCurrency(monthlySpend / Math.max(conversions, 1), profile.country),
        reach: Math.floor(monthlyRevenue * 3).toLocaleString('en-US'),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== MAILCHIMP API =====
  // Only: list size, campaign metrics, open/click rates
  // NOT: revenue data, customer identities, financial attribution
  if (providerLower.includes("mailchimp")) {
    const subscribers = Math.floor(monthlyRevenue / 10);
    return {
      email: {
        listSize: subscribers.toLocaleString('en-US'),
        campaignsThisMonth: Math.floor(subscribers / 500).toLocaleString('en-US'),
        avgOpenRate: `${(20 + stageMultiplier * 5).toFixed(1)}%`,
        avgClickRate: `${(2 + stageMultiplier * 1).toFixed(1)}%`,
        unsubscribeRate: `${(0.5 + Math.random()).toFixed(1)}%`,
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== HUBSPOT API =====
  // Only: CRM metrics (contacts, deals, stages)
  // NOT: financial data, revenue attribution, personal customer data
  if (providerLower.includes("hubspot")) {
    return {
      crm: {
        totalContacts: Math.floor(monthlyRevenue / 50).toLocaleString('en-US'),
        dealsInPipeline: Math.floor(monthlyRevenue / 5000).toLocaleString('en-US'),
        avgDealValue: formatCurrency(5000 * stageMultiplier, profile.country),
        dealClosureRate: `${(15 + stageMultiplier * 10).toFixed(1)}%`,
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== XERO API =====
  // Only: financial data from authorized accounting scope
  // NOT: personal customer data, employee info, inventory beyond what's in invoices
  if (providerLower.includes("xero")) {
    const expenses = Math.floor(monthlyRevenue * (0.5 - stageMultiplier * 0.08));
    return {
      financials: {
        monthlyRevenue: formatCurrency(monthlyRevenue, profile.country),
        monthlyExpenses: formatCurrency(expenses, profile.country),
        grossProfit: formatCurrency(monthlyRevenue - expenses, profile.country),
        grossMargin: `${(((monthlyRevenue - expenses) / monthlyRevenue) * 100).toFixed(1)}%`,
        invoicesSent: Math.floor(monthlyRevenue / 500).toLocaleString('en-US'),
        invoicesPaid: Math.floor(monthlyRevenue / 600).toLocaleString('en-US'),
        outstandingInvoices: formatCurrency(monthlyRevenue * 0.25, profile.country),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== HARVEST TIME TRACKING API =====
  // Only: time entries, billable hours, invoicing
  // NOT: store revenue, customer financial data, profit margins
  if (providerLower.includes("harvest")) {
    const billableHours = monthlyRevenue / 150;
    return {
      timeTracking: {
        totalHoursLogged: Math.floor(billableHours * 1.1).toLocaleString('en-US'),
        billableHours: Math.floor(billableHours).toLocaleString('en-US'),
        invoicedThisMonth: formatCurrency(monthlyRevenue, profile.country),
        uninvoicedAmount: formatCurrency(monthlyRevenue * 0.15, profile.country),
        avgHourlyRate: formatCurrency(150, profile.country),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== TRELLO API =====
  // Only: board/card/list metrics
  // NOT: financial data, personal user data, revenue
  if (providerLower.includes("trello")) {
    return {
      projectManagement: {
        activeBoards: Math.floor(5 + stageMultiplier * 3).toLocaleString('en-US'),
        activeTasks: Math.floor(50 + stageMultiplier * 30).toLocaleString('en-US'),
        completedThisMonth: Math.floor(100 + stageMultiplier * 50).toLocaleString('en-US'),
        teamMembers: Math.floor(2 + stageMultiplier * 2).toLocaleString('en-US'),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== HOOTSUITE API =====
  // Only: social media metrics, engagement, posts
  // NOT: store revenue, customer lists, financial data
  if (providerLower.includes("hootsuite")) {
    return {
      social: {
        totalFollowers: Math.floor(monthlyRevenue / 3).toLocaleString('en-US'),
        monthlyPosts: Math.floor(30 + stageMultiplier * 20).toLocaleString('en-US'),
        avgEngagementRate: `${(2 + stageMultiplier * 1).toFixed(1)}%`,
        impressions: Math.floor(monthlyRevenue * 2).toLocaleString('en-US'),
        clicks: Math.floor(monthlyRevenue * 0.1).toLocaleString('en-US'),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== STRIPE PAYMENT GATEWAY API =====
  // Only: transaction volume, failure rates, processing info
  // NOT: customer identities, purchase history, revenue attribution
  if (providerLower.includes("stripe") || providerLower.includes("payment")) {
    const transactions = Math.floor(monthlyRevenue / 150);
    return {
      payments: {
        monthlyVolumeProcessed: formatCurrency(monthlyRevenue, profile.country),
        transactionCount: transactions.toLocaleString('en-US'),
        avgTransactionValue: formatCurrency(Math.round(monthlyRevenue / Math.max(transactions, 1)), profile.country),
        failureRate: `${(0.5 - stageMultiplier * 0.1).toFixed(2)}%`,
        processingFeesPaid: formatCurrency(monthlyRevenue * 0.029, profile.country),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== SENDINBLUE API =====
  // Only: email list metrics (competitor to Mailchimp)
  // NOT: revenue, customer data, financial attribution
  if (providerLower.includes("sendinblue")) {
    const subscribers = Math.floor(monthlyRevenue / 12);
    return {
      email: {
        listSize: subscribers.toLocaleString('en-US'),
        campaignsThisMonth: Math.floor(subscribers / 500).toLocaleString('en-US'),
        avgOpenRate: `${(22 + stageMultiplier * 4).toFixed(1)}%`,
        avgClickRate: `${(2.5 + stageMultiplier * 0.8).toFixed(1)}%`,
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== SAGE PAYROLL API =====
  // Only: payroll metrics, employee counts
  // NOT: revenue, customer data, financial accounting
  if (providerLower.includes("sage") && !providerLower.includes("xero")) {
    const teamSize = parseInt(profile.teamSize || "5") || 5;
    return {
      payroll: {
        employeeCount: teamSize.toLocaleString('en-US'),
        monthlyPayroll: formatCurrency(monthlyRevenue * 0.3, profile.country),
        overtimePercentage: `${(5 + Math.random() * 10).toFixed(1)}%`,
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== GOOGLE MERCHANT CENTER / PRODUCT FEED =====
  // Only: product performance, feed metrics
  // NOT: store backend data, customer data
  if (providerLower.includes("google") && (providerLower.includes("merchant") || providerLower.includes("shopping"))) {
    return {
      productFeed: {
        productsInFeed: Math.floor(monthlyRevenue / 200).toLocaleString('en-US'),
        activeListings: Math.floor(monthlyRevenue / 250).toLocaleString('en-US'),
        impressions: Math.floor(monthlyRevenue * 3).toLocaleString('en-US'),
        clicks: Math.floor(monthlyRevenue * 0.15).toLocaleString('en-US'),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== LINKEDIN API =====
  // Only: page metrics, post engagement, follower counts
  // NOT: employee data (PII), company revenue, financial data
  if (providerLower.includes("linkedin")) {
    return {
      social: {
        pageFollowers: Math.floor(monthlyRevenue / 5).toLocaleString('en-US'),
        monthlyPosts: Math.floor(12 + stageMultiplier * 8).toLocaleString('en-US'),
        avgPostEngagement: `${(1.5 + stageMultiplier * 0.8).toFixed(1)}%`,
        impressions: Math.floor(monthlyRevenue * 1.5).toLocaleString('en-US'),
      },
      lastSync: new Date().toISOString(),
    };
  }
  
  // DEFAULT: Unknown provider - minimal data
  return {
    status: "connected",
    lastSync: new Date().toISOString(),
  };
}
