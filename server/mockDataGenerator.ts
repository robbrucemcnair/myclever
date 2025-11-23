/**
 * Smart Mock Data Generator
 * Creates realistic mock data based on:
 * - Connected integrations (determines data structure)
 * - Business type
 * - Business stage
 * - Monthly revenue
 */

export interface BusinessProfile {
  businessType: string;
  businessStage: string;
  monthlyRevenue: string;
  teamSize?: string;
}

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

// E-commerce specific data
function generateEcommerceMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  // E-commerce KPIs
  const avgOrderValue = Math.floor((monthlyRevenue / (monthlyRevenue / 100)) * 0.8); // AOV = revenue / transaction count
  const conversionRate = profile.businessStage === "startup" ? 1.2 : profile.businessStage === "growth" ? 2.1 : 3.5;
  const avgMonthlyTransactions = Math.floor(monthlyRevenue / avgOrderValue);
  const customerCount = Math.floor(avgMonthlyTransactions * 0.6); // 60% repeat customers
  const cartAbandonmentRate = 75 - (stageMultiplier * 5); // Lower for established businesses
  const repeatCustomerRate = 30 + (stageMultiplier * 10);
  
  return {
    revenue: `$${(monthlyRevenue / 1000).toFixed(1)}k`,
    margin: `${(25 + stageMultiplier * 5).toFixed(0)}%`,
    customerCount: Math.floor(customerCount),
    avgOrderValue: `$${avgOrderValue.toFixed(0)}`,
    conversionRate: `${conversionRate.toFixed(1)}%`,
    cartAbandonmentRate: `${cartAbandonmentRate.toFixed(0)}%`,
    repeatCustomerRate: `${repeatCustomerRate.toFixed(0)}%`,
    monthlyTraffic: Math.floor(avgMonthlyTransactions * 5),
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
    mrr: `$${monthlyRevenue.toFixed(0)}`,
    churnRate: `${churnRate.toFixed(1)}%`,
    cac: `$${cac.toFixed(0)}`,
    ltv: `$${ltv.toFixed(0)}`,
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
    avgClientValue: `$${avgClientValue.toFixed(0)}`,
    utilization: `${utilization.toFixed(0)}%`,
    clientRetention: `${clientRetention.toFixed(0)}%`,
    billableHoursMonthly: Math.floor((monthlyRevenue / 150) * 1),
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
    transactionCount,
    customerBase,
    repeatRate: `${repeatRate.toFixed(0)}%`,
    avgTransactionValue: `$${avgTransactionValue.toFixed(2)}`,
    monthlyFootTraffic: footTraffic,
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
    activeStudents,
    completionRate: `${completionRate.toFixed(0)}%`,
    studentSatisfaction: `${studentSatisfaction.toFixed(0)}%`,
    enrollmentLeads,
    conversionRate: `${conversionRate.toFixed(0)}%`,
    avgStudentLifetime: `$${(activeStudents * avgCoachingPrice * (1 - (100 - completionRate) / 100)).toFixed(0)}`,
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
 */
export function generateIntegrationSpecificData(provider: string, profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const providerLower = provider.toLowerCase();
  
  if (providerLower.includes("shopify")) {
    return {
      totalRevenue: monthlyRevenue,
      orders: Math.floor(monthlyRevenue / 100),
      avgOrderValue: Math.floor(monthlyRevenue / Math.max(1, Math.floor(monthlyRevenue / 100))),
      conversionRate: (1.5 + stageMultiplier * 1.5).toFixed(2),
      topProducts: ["Product A", "Product B", "Product C"],
      cartAbandonmentRate: (70 - stageMultiplier * 10).toFixed(1),
    };
  }
  
  if (providerLower.includes("stripe") || providerLower.includes("payment")) {
    return {
      monthlyProcessed: monthlyRevenue,
      transactionCount: Math.floor(monthlyRevenue / 150),
      avgTransactionValue: Math.floor(monthlyRevenue / Math.max(1, Math.floor(monthlyRevenue / 150))),
      failureRate: (0.5 - stageMultiplier * 0.1).toFixed(2),
      processingFeesPaid: (monthlyRevenue * 0.029).toFixed(2),
    };
  }
  
  if (providerLower.includes("hubspot")) {
    return {
      contacts: Math.floor(monthlyRevenue / 50),
      deals: Math.floor(monthlyRevenue / 5000),
      dealValue: Math.floor(5000 * stageMultiplier),
      conversionRate: (15 + stageMultiplier * 10).toFixed(1),
      avgDealSize: Math.floor(monthlyRevenue / Math.max(1, Math.floor(monthlyRevenue / 5000))),
    };
  }
  
  if (providerLower.includes("xero") || providerLower.includes("sage")) {
    return {
      revenue: monthlyRevenue,
      expenses: Math.floor(monthlyRevenue * (0.6 - stageMultiplier * 0.1)),
      cashFlow: Math.floor(monthlyRevenue * (0.35 + stageMultiplier * 0.05)),
      outstandingInvoices: Math.floor(monthlyRevenue * 0.3),
      overdueDays: Math.floor(15 + Math.random() * 15),
    };
  }
  
  if (providerLower.includes("mailchimp")) {
    const subscribers = Math.floor(monthlyRevenue / 10);
    return {
      subscribers,
      campaigns: Math.floor(subscribers / 500),
      openRate: (20 + stageMultiplier * 5).toFixed(1),
      clickRate: (2 + stageMultiplier * 1).toFixed(1),
      conversionRate: (0.5 + stageMultiplier * 0.5).toFixed(2),
    };
  }
  
  // Default for unknown provider
  return {
    dataAvailable: true,
    lastSync: new Date().toISOString(),
  };
}
