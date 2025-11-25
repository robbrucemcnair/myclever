import { getLocale, formatCurrency } from "./locales";

/**
 * Smart Mock Data Generator
 * Creates realistic, sector-specific mock data based on:
 * - Business type (ecommerce, agency_service, saas, local, coaching, other)
 * - Connected integrations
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

// ============================================================================
// SECTOR-SPECIFIC PRODUCT & SERVICE CATALOGS
// ============================================================================

// E-COMMERCE: Fashion/Lifestyle Store
const ECOMMERCE_PRODUCTS = {
  storeName: "Urban Thread Co.",
  storeType: "Premium Fashion & Lifestyle",
  products: [
    { name: "Organic Cotton Oversized Hoodie", sku: "UTH-001", avgPrice: 89.99, cost: 28.00, category: "Apparel" },
    { name: "Sustainable Denim Slim Fit Jeans", sku: "UTD-012", avgPrice: 119.99, cost: 38.00, category: "Apparel" },
    { name: "Recycled Canvas Weekender Bag", sku: "UTB-003", avgPrice: 149.99, cost: 42.00, category: "Accessories" },
    { name: "Bamboo Fiber Basic Tee 3-Pack", sku: "UTT-024", avgPrice: 59.99, cost: 15.00, category: "Apparel" },
    { name: "Merino Wool Beanie Hat", sku: "UTA-007", avgPrice: 34.99, cost: 9.50, category: "Accessories" },
  ],
  suppliers: [
    { name: "EcoTextile Partners Ltd", location: "Portugal", leadTime: "14 days" },
    { name: "GreenCotton Mills", location: "Turkey", leadTime: "21 days" },
  ],
  topCustomers: [
    { name: "Sarah M.", orders: 12, totalSpend: 1847.88, location: "London" },
    { name: "James K.", orders: 8, totalSpend: 1234.92, location: "Manchester" },
    { name: "Emma L.", orders: 7, totalSpend: 987.93, location: "Edinburgh" },
  ],
};

// AGENCY/SERVICE: Digital Marketing Agency
const AGENCY_SERVICES = {
  agencyName: "Catalyst Digital Agency",
  serviceType: "Full-Service Digital Marketing",
  services: [
    { name: "SEO Monthly Retainer", code: "SEO-RET", price: 2500, hourlyRate: 125, hoursPerMonth: 20 },
    { name: "PPC Campaign Management", code: "PPC-MGT", price: 3000, hourlyRate: 150, hoursPerMonth: 20 },
    { name: "Social Media Management", code: "SMM-PRO", price: 1800, hourlyRate: 90, hoursPerMonth: 20 },
    { name: "Content Marketing Package", code: "CNT-PKG", price: 2200, hourlyRate: 110, hoursPerMonth: 20 },
    { name: "Brand Strategy Consulting", code: "BRD-CON", price: 5000, hourlyRate: 200, hoursPerMonth: 25 },
  ],
  clients: [
    { name: "TechStart Ltd", industry: "SaaS", monthlyRetainer: 8500, contractLength: "12 months", status: "active" },
    { name: "Green Gardens Co", industry: "E-commerce", monthlyRetainer: 4500, contractLength: "6 months", status: "active" },
    { name: "Metro Fitness Club", industry: "Health & Fitness", monthlyRetainer: 3200, contractLength: "12 months", status: "active" },
    { name: "Artisan Coffee Roasters", industry: "Food & Beverage", monthlyRetainer: 2800, contractLength: "6 months", status: "active" },
    { name: "CloudSecure Inc", industry: "Cybersecurity", monthlyRetainer: 6000, contractLength: "12 months", status: "at_risk" },
  ],
  teamMembers: [
    { name: "Alex Chen", role: "Account Director", utilization: 85 },
    { name: "Maya Patel", role: "SEO Specialist", utilization: 92 },
    { name: "Tom Wilson", role: "PPC Manager", utilization: 88 },
    { name: "Sophie Brown", role: "Content Strategist", utilization: 78 },
  ],
  projects: [
    { name: "TechStart Website Redesign", client: "TechStart Ltd", value: 15000, status: "in_progress", completion: 65 },
    { name: "Green Gardens Q1 Campaign", client: "Green Gardens Co", value: 8000, status: "in_progress", completion: 40 },
    { name: "Metro Fitness App Launch", client: "Metro Fitness Club", value: 12000, status: "planning", completion: 15 },
  ],
};

// SAAS: Project Management Software
const SAAS_PRODUCT = {
  productName: "TaskFlow Pro",
  productType: "Project Management & Collaboration",
  plans: [
    { name: "Starter", monthlyPrice: 19, annualPrice: 190, features: ["5 users", "10 projects", "Basic reports"] },
    { name: "Professional", monthlyPrice: 49, annualPrice: 490, features: ["25 users", "Unlimited projects", "Advanced analytics"] },
    { name: "Enterprise", monthlyPrice: 149, annualPrice: 1490, features: ["Unlimited users", "Custom integrations", "Dedicated support"] },
  ],
  customers: [
    { name: "Velocity Tech", plan: "Enterprise", users: 85, mrr: 149, status: "healthy", nps: 9 },
    { name: "Creative Studio X", plan: "Professional", users: 18, mrr: 49, status: "healthy", nps: 8 },
    { name: "StartupHub", plan: "Professional", users: 22, mrr: 49, status: "at_risk", nps: 6 },
    { name: "Digital Nomads Co", plan: "Starter", users: 4, mrr: 19, status: "healthy", nps: 9 },
    { name: "Innovation Labs", plan: "Enterprise", users: 120, mrr: 149, status: "expansion", nps: 10 },
  ],
  features: [
    { name: "Kanban Boards", adoption: 92, satisfaction: 4.5 },
    { name: "Time Tracking", adoption: 78, satisfaction: 4.2 },
    { name: "Gantt Charts", adoption: 65, satisfaction: 4.0 },
    { name: "Team Chat", adoption: 88, satisfaction: 4.3 },
    { name: "Reporting Dashboard", adoption: 71, satisfaction: 3.9 },
  ],
  cohorts: {
    lastMonth: { newCustomers: 45, churned: 8, expanded: 12 },
    thisMonth: { newCustomers: 52, churned: 6, expanded: 15 },
  },
};

// LOCAL BUSINESS: Specialty Coffee Shop
const LOCAL_BUSINESS = {
  businessName: "The Roasted Bean",
  businessType: "Specialty Coffee Shop & Bakery",
  menuItems: [
    { name: "Single Origin Pour Over", category: "Coffee", price: 4.50, cost: 0.85, dailySales: 45 },
    { name: "Signature Oat Milk Latte", category: "Coffee", price: 5.25, cost: 1.10, dailySales: 62 },
    { name: "Artisan Sourdough Toast", category: "Food", price: 6.50, cost: 1.80, dailySales: 28 },
    { name: "House-Made Croissant", category: "Bakery", price: 4.25, cost: 0.95, dailySales: 35 },
    { name: "Avocado Toast Special", category: "Food", price: 9.50, cost: 2.80, dailySales: 22 },
  ],
  regularCustomers: [
    { name: "Morning Rush Regulars", count: 45, avgWeeklyVisits: 4.5, avgSpend: 8.50 },
    { name: "Work-from-Home Crowd", count: 32, avgWeeklyVisits: 3.0, avgSpend: 12.00 },
    { name: "Weekend Brunchers", count: 85, avgWeeklyVisits: 1.2, avgSpend: 18.50 },
  ],
  suppliers: [
    { name: "Origin Coffee Collective", product: "Single Origin Beans", weeklyOrder: 15 },
    { name: "Local Dairy Farm", product: "Organic Milk", weeklyOrder: 40 },
    { name: "Artisan Bakery Supply", product: "Flour & Pastries", weeklyOrder: 25 },
  ],
  peakHours: [
    { time: "7:00-9:00 AM", avgTransactions: 85, avgTicket: 7.20 },
    { time: "12:00-2:00 PM", avgTransactions: 65, avgTicket: 11.50 },
    { time: "3:00-5:00 PM", avgTransactions: 45, avgTicket: 6.80 },
  ],
};

// COACHING: Business & Executive Coaching
const COACHING_BUSINESS = {
  businessName: "Leadership Edge Coaching",
  coachingType: "Executive & Business Leadership",
  programs: [
    { name: "Executive 1:1 Coaching", code: "EXC-101", price: 2500, sessions: 4, duration: "90 min" },
    { name: "Leadership Accelerator", code: "LEA-201", price: 4500, sessions: 8, duration: "60 min" },
    { name: "Team Performance Workshop", code: "TPW-301", price: 8000, sessions: 2, duration: "Full day" },
    { name: "Founder Mastermind Group", code: "FMG-401", price: 1500, sessions: 4, duration: "2 hours" },
    { name: "Career Transition Package", code: "CTP-501", price: 3500, sessions: 6, duration: "75 min" },
  ],
  clients: [
    { name: "David Chen", title: "CEO", company: "TechVentures", program: "Executive 1:1 Coaching", sessionsCompleted: 12, satisfaction: 9.5 },
    { name: "Sarah Williams", title: "VP Marketing", company: "RetailCo", program: "Leadership Accelerator", sessionsCompleted: 6, satisfaction: 9.0 },
    { name: "Marcus Johnson", title: "Founder", company: "StartupX", program: "Founder Mastermind Group", sessionsCompleted: 8, satisfaction: 8.5 },
    { name: "Emily Park", title: "Director", company: "FinanceFirst", program: "Career Transition Package", sessionsCompleted: 4, satisfaction: 9.2 },
  ],
  testimonials: [
    { client: "David Chen", quote: "Transformed my leadership approach completely", rating: 10 },
    { client: "Sarah Williams", quote: "Best investment in my career development", rating: 9 },
  ],
  metrics: {
    avgClientRetention: "18 months",
    avgSessionsPerClient: 24,
    referralRate: "45%",
    completionRate: "92%",
  },
};

// OTHER: Freelance Photography Business
const OTHER_BUSINESS = {
  businessName: "Captured Moments Studio",
  businessType: "Freelance Photography & Videography",
  services: [
    { name: "Wedding Photography Package", code: "WED-PRO", price: 3500, duration: "Full day", includes: "500+ edited photos" },
    { name: "Corporate Headshots Session", code: "COR-HEAD", price: 450, duration: "2 hours", includes: "10 retouched images" },
    { name: "Product Photography Pack", code: "PRD-PKG", price: 800, duration: "Half day", includes: "25 product shots" },
    { name: "Event Coverage", code: "EVT-COV", price: 1200, duration: "4 hours", includes: "150+ edited photos" },
    { name: "Social Media Content Day", code: "SMC-DAY", price: 650, duration: "3 hours", includes: "30 lifestyle images" },
  ],
  clients: [
    { name: "James & Sophie (Wedding)", type: "Wedding", value: 3500, date: "2024-03-15", status: "completed" },
    { name: "TechStartup Inc", type: "Corporate", value: 1350, date: "2024-02-28", status: "completed" },
    { name: "Luxe Candle Co", type: "Product", value: 2400, date: "2024-03-01", status: "in_progress" },
    { name: "Metro Events Agency", type: "Event", value: 3600, date: "2024-03-20", status: "booked" },
  ],
  equipment: [
    { name: "Sony A7IV Camera Body", value: 2500, status: "owned" },
    { name: "24-70mm f/2.8 Lens", value: 2200, status: "owned" },
    { name: "Lighting Kit Pro", value: 1800, status: "owned" },
  ],
  portfolio: {
    totalShots: 15000,
    publishedGalleries: 45,
    clientReviews: 38,
    avgRating: 4.9,
  },
};

// ============================================================================
// REVENUE & STAGE CONFIGURATIONS
// ============================================================================

const REVENUE_RANGES: Record<string, { min: number; max: number }> = {
  under_10k: { min: 3000, max: 9999 },
  "10-50k": { min: 10000, max: 49999 },
  "50-100k": { min: 50000, max: 99999 },
  "100-250k": { min: 100000, max: 249999 },
  "250k_plus": { min: 250000, max: 500000 },
};

const STAGE_MULTIPLIERS: Record<string, number> = {
  startup: 0.7,
  growth: 1.0,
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

// ============================================================================
// SECTOR-SPECIFIC DATA GENERATORS
// ============================================================================

function generateEcommerceMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const totalOrders = Math.floor(monthlyRevenue / 85);
  const avgOrderValue = monthlyRevenue / totalOrders;
  const conversionRate = 1.8 + (stageMultiplier * 0.7);
  const cartAbandonmentRate = 72 - (stageMultiplier * 8);
  const repeatCustomerRate = 25 + (stageMultiplier * 15);
  const customerCount = Math.floor(totalOrders * 0.7);
  
  const topProducts = ECOMMERCE_PRODUCTS.products.map((p, idx) => {
    const revenueShare = [0.32, 0.24, 0.18, 0.15, 0.11][idx];
    const productRevenue = monthlyRevenue * revenueShare;
    const unitsSold = Math.floor(productRevenue / p.avgPrice);
    const margin = ((p.avgPrice - p.cost) / p.avgPrice * 100).toFixed(1);
    
    return {
      name: p.name,
      sku: p.sku,
      rank: idx + 1,
      monthlyRevenue: formatCurrency(productRevenue, profile.country),
      unitsSold,
      price: formatCurrency(p.avgPrice, profile.country),
      cost: formatCurrency(p.cost, profile.country),
      margin: `${margin}%`,
      category: p.category,
      status: idx < 2 ? 'top_seller' : idx > 3 ? 'underperforming' : 'stable',
      conversionRate: `${(conversionRate * (1 - idx * 0.15)).toFixed(1)}%`,
    };
  });
  
  return {
    businessName: ECOMMERCE_PRODUCTS.storeName,
    businessType: ECOMMERCE_PRODUCTS.storeType,
    revenue: formatCurrency(monthlyRevenue, profile.country),
    margin: `${(55 + stageMultiplier * 8).toFixed(0)}%`,
    totalOrders: totalOrders.toLocaleString('en-US'),
    customerCount: customerCount.toLocaleString('en-US'),
    avgOrderValue: formatCurrency(avgOrderValue, profile.country),
    conversionRate: `${conversionRate.toFixed(1)}%`,
    cartAbandonmentRate: `${cartAbandonmentRate.toFixed(0)}%`,
    repeatCustomerRate: `${repeatCustomerRate.toFixed(0)}%`,
    monthlyTraffic: Math.floor(totalOrders / (conversionRate / 100)).toLocaleString('en-US'),
    topProducts,
    topCustomers: ECOMMERCE_PRODUCTS.topCustomers.map(c => ({
      ...c,
      totalSpend: formatCurrency(c.totalSpend * stageMultiplier, profile.country),
    })),
    suppliers: ECOMMERCE_PRODUCTS.suppliers,
    returnsRate: `${(8 - stageMultiplier * 2).toFixed(1)}%`,
    inventoryTurnover: `${(4 + stageMultiplier * 1.5).toFixed(1)}x`,
  };
}

function generateAgencyMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const teamSize = Math.max(3, Math.floor(monthlyRevenue / 12000));
  const activeClients = Math.floor(teamSize * 2.5 * stageMultiplier);
  const avgRetainer = monthlyRevenue / activeClients;
  const utilization = 72 + (stageMultiplier * 10);
  const clientRetention = 78 + (stageMultiplier * 10);
  const billableHours = Math.floor(monthlyRevenue / 125);
  
  const servicesBreakdown = AGENCY_SERVICES.services.map((s, idx) => {
    const revenueShare = [0.28, 0.25, 0.20, 0.15, 0.12][idx];
    const serviceRevenue = monthlyRevenue * revenueShare;
    const clientsUsingService = Math.floor(activeClients * (0.8 - idx * 0.12));
    
    return {
      name: s.name,
      code: s.code,
      monthlyRevenue: formatCurrency(serviceRevenue, profile.country),
      clientsUsing: clientsUsingService,
      avgPrice: formatCurrency(s.price * stageMultiplier, profile.country),
      hourlyRate: formatCurrency(s.hourlyRate, profile.country),
      profitMargin: `${(45 + stageMultiplier * 8 - idx * 3).toFixed(0)}%`,
    };
  });
  
  const scaledClients = AGENCY_SERVICES.clients.map(c => ({
    ...c,
    monthlyRetainer: formatCurrency(c.monthlyRetainer * (monthlyRevenue / 25000), profile.country),
  }));
  
  return {
    businessName: AGENCY_SERVICES.agencyName,
    businessType: AGENCY_SERVICES.serviceType,
    revenue: formatCurrency(monthlyRevenue, profile.country),
    margin: `${(38 + stageMultiplier * 7).toFixed(0)}%`,
    teamSize,
    revenuePerEmployee: formatCurrency(monthlyRevenue / teamSize, profile.country),
    activeClients,
    avgRetainer: formatCurrency(avgRetainer, profile.country),
    utilization: `${utilization.toFixed(0)}%`,
    clientRetention: `${clientRetention.toFixed(0)}%`,
    billableHoursMonthly: billableHours.toLocaleString('en-US'),
    avgHourlyRate: formatCurrency(monthlyRevenue / billableHours, profile.country),
    services: servicesBreakdown,
    clients: scaledClients,
    teamMembers: AGENCY_SERVICES.teamMembers,
    activeProjects: AGENCY_SERVICES.projects.map(p => ({
      ...p,
      value: formatCurrency(p.value * (monthlyRevenue / 25000), profile.country),
    })),
    pipelineValue: formatCurrency(monthlyRevenue * 2.5, profile.country),
    atRiskClients: Math.floor(activeClients * 0.12),
  };
}

function generateSaasMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const avgMrr = 45 * stageMultiplier;
  const totalCustomers = Math.floor(monthlyRevenue / avgMrr);
  const churnRate = 6 - (stageMultiplier * 2);
  const cac = Math.floor((monthlyRevenue * 0.35) / (totalCustomers * 0.15));
  const ltv = avgMrr * (12 / (churnRate / 100));
  const nrr = 98 + (stageMultiplier * 12);
  const trialConversion = 12 + (stageMultiplier * 8);
  
  const planBreakdown = SAAS_PRODUCT.plans.map((plan, idx) => {
    const customerShare = [0.45, 0.40, 0.15][idx];
    const planCustomers = Math.floor(totalCustomers * customerShare);
    const planMrr = planCustomers * plan.monthlyPrice;
    
    return {
      name: plan.name,
      monthlyPrice: formatCurrency(plan.monthlyPrice, profile.country),
      annualPrice: formatCurrency(plan.annualPrice, profile.country),
      customers: planCustomers.toLocaleString('en-US'),
      mrr: formatCurrency(planMrr, profile.country),
      shareOfRevenue: `${(customerShare * 100).toFixed(0)}%`,
      features: plan.features,
    };
  });
  
  const scaledCustomers = SAAS_PRODUCT.customers.map(c => ({
    ...c,
    mrr: formatCurrency(c.mrr * stageMultiplier, profile.country),
    users: Math.floor(c.users * (totalCustomers / 100)),
  }));
  
  return {
    businessName: SAAS_PRODUCT.productName,
    businessType: SAAS_PRODUCT.productType,
    mrr: formatCurrency(monthlyRevenue, profile.country),
    arr: formatCurrency(monthlyRevenue * 12, profile.country),
    margin: `${(65 + stageMultiplier * 10).toFixed(0)}%`,
    totalCustomers: totalCustomers.toLocaleString('en-US'),
    avgMrr: formatCurrency(avgMrr, profile.country),
    churnRate: `${churnRate.toFixed(1)}%`,
    cac: formatCurrency(cac, profile.country),
    ltv: formatCurrency(ltv, profile.country),
    ltvCacRatio: `${(ltv / cac).toFixed(1)}:1`,
    nrr: `${nrr.toFixed(0)}%`,
    trialConversion: `${trialConversion.toFixed(0)}%`,
    paybackPeriod: `${(cac / avgMrr).toFixed(1)} months`,
    plans: planBreakdown,
    topCustomers: scaledCustomers,
    featureAdoption: SAAS_PRODUCT.features,
    cohorts: {
      lastMonth: {
        ...SAAS_PRODUCT.cohorts.lastMonth,
        newCustomers: Math.floor(SAAS_PRODUCT.cohorts.lastMonth.newCustomers * (totalCustomers / 100)),
      },
      thisMonth: {
        ...SAAS_PRODUCT.cohorts.thisMonth,
        newCustomers: Math.floor(SAAS_PRODUCT.cohorts.thisMonth.newCustomers * (totalCustomers / 100)),
      },
    },
    activeTrials: Math.floor(totalCustomers * 0.08).toLocaleString('en-US'),
    monthlyActiveUsers: Math.floor(totalCustomers * 0.72).toLocaleString('en-US'),
  };
}

function generateLocalBusinessMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const avgTicket = 8.50 * stageMultiplier;
  const dailyTransactions = Math.floor((monthlyRevenue / 30) / avgTicket);
  const monthlyTransactions = dailyTransactions * 30;
  const uniqueCustomers = Math.floor(monthlyTransactions * 0.35);
  const repeatRate = 42 + (stageMultiplier * 15);
  const customerSatisfaction = 88 + (stageMultiplier * 5);
  
  const menuPerformance = LOCAL_BUSINESS.menuItems.map((item, idx) => {
    const revenueShare = [0.28, 0.30, 0.15, 0.14, 0.13][idx];
    const itemRevenue = monthlyRevenue * revenueShare;
    const monthlySales = Math.floor(itemRevenue / item.price);
    const margin = ((item.price - item.cost) / item.price * 100).toFixed(1);
    
    return {
      name: item.name,
      category: item.category,
      price: formatCurrency(item.price, profile.country),
      cost: formatCurrency(item.cost, profile.country),
      monthlySales,
      monthlyRevenue: formatCurrency(itemRevenue, profile.country),
      margin: `${margin}%`,
      dailyAvg: Math.floor(monthlySales / 30),
      status: idx < 2 ? 'bestseller' : idx > 3 ? 'slow_mover' : 'stable',
    };
  });
  
  return {
    businessName: LOCAL_BUSINESS.businessName,
    businessType: LOCAL_BUSINESS.businessType,
    revenue: formatCurrency(monthlyRevenue, profile.country),
    margin: `${(58 + stageMultiplier * 8).toFixed(0)}%`,
    dailyTransactions: dailyTransactions.toLocaleString('en-US'),
    monthlyTransactions: monthlyTransactions.toLocaleString('en-US'),
    uniqueCustomers: uniqueCustomers.toLocaleString('en-US'),
    avgTicket: formatCurrency(avgTicket, profile.country),
    repeatRate: `${repeatRate.toFixed(0)}%`,
    customerSatisfaction: `${customerSatisfaction.toFixed(0)}%`,
    googleRating: (4.2 + stageMultiplier * 0.3).toFixed(1),
    reviewCount: Math.floor(uniqueCustomers * 0.15).toLocaleString('en-US'),
    menuPerformance,
    customerSegments: LOCAL_BUSINESS.regularCustomers.map(segment => ({
      ...segment,
      avgSpend: formatCurrency(segment.avgSpend * stageMultiplier, profile.country),
      monthlyValue: formatCurrency(segment.count * segment.avgWeeklyVisits * 4 * segment.avgSpend, profile.country),
    })),
    peakHours: LOCAL_BUSINESS.peakHours.map(h => ({
      ...h,
      avgTicket: formatCurrency(h.avgTicket * stageMultiplier, profile.country),
    })),
    suppliers: LOCAL_BUSINESS.suppliers,
    laborCostPercent: `${(32 - stageMultiplier * 4).toFixed(0)}%`,
    foodCostPercent: `${(28 - stageMultiplier * 3).toFixed(0)}%`,
  };
}

function generateCoachingMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const avgProgramValue = 3200 * stageMultiplier;
  const activeClients = Math.floor(monthlyRevenue / (avgProgramValue / 4));
  const completionRate = 85 + (stageMultiplier * 8);
  const clientSatisfaction = 9.0 + (stageMultiplier * 0.4);
  const referralRate = 35 + (stageMultiplier * 12);
  const sessionDelivered = Math.floor(activeClients * 3.5);
  
  const programBreakdown = COACHING_BUSINESS.programs.map((program, idx) => {
    const revenueShare = [0.30, 0.28, 0.20, 0.12, 0.10][idx];
    const programRevenue = monthlyRevenue * revenueShare;
    const enrollments = Math.floor(programRevenue / program.price);
    
    return {
      name: program.name,
      code: program.code,
      price: formatCurrency(program.price * stageMultiplier, profile.country),
      sessions: program.sessions,
      duration: program.duration,
      monthlyRevenue: formatCurrency(programRevenue, profile.country),
      activeEnrollments: enrollments,
      avgCompletionRate: `${(completionRate - idx * 3).toFixed(0)}%`,
    };
  });
  
  return {
    businessName: COACHING_BUSINESS.businessName,
    businessType: COACHING_BUSINESS.coachingType,
    revenue: formatCurrency(monthlyRevenue, profile.country),
    margin: `${(82 + stageMultiplier * 6).toFixed(0)}%`,
    activeClients: activeClients.toLocaleString('en-US'),
    avgProgramValue: formatCurrency(avgProgramValue, profile.country),
    sessionsDelivered: sessionDelivered.toLocaleString('en-US'),
    completionRate: `${completionRate.toFixed(0)}%`,
    clientSatisfaction: `${clientSatisfaction.toFixed(1)}/10`,
    npsScore: Math.floor(50 + stageMultiplier * 20),
    referralRate: `${referralRate.toFixed(0)}%`,
    avgClientLifetime: `${(14 + stageMultiplier * 6).toFixed(0)} months`,
    programs: programBreakdown,
    topClients: COACHING_BUSINESS.clients.map(c => ({
      ...c,
      satisfaction: c.satisfaction * (0.95 + stageMultiplier * 0.05),
    })),
    testimonials: COACHING_BUSINESS.testimonials,
    waitlistLength: Math.floor(activeClients * 0.25).toLocaleString('en-US'),
    leadConversion: `${(22 + stageMultiplier * 10).toFixed(0)}%`,
    hoursDelivered: sessionDelivered * 1.25,
  };
}

function generateOtherMockData(profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  
  const avgProjectValue = 1800 * stageMultiplier;
  const monthlyBookings = Math.floor(monthlyRevenue / avgProjectValue);
  const clientSatisfaction = 4.7 + (stageMultiplier * 0.15);
  const repeatClients = 28 + (stageMultiplier * 12);
  const referralRate = 40 + (stageMultiplier * 15);
  
  const serviceBreakdown = OTHER_BUSINESS.services.map((service, idx) => {
    const revenueShare = [0.35, 0.20, 0.18, 0.15, 0.12][idx];
    const serviceRevenue = monthlyRevenue * revenueShare;
    const bookings = Math.floor(serviceRevenue / service.price);
    
    return {
      name: service.name,
      code: service.code,
      price: formatCurrency(service.price * stageMultiplier, profile.country),
      duration: service.duration,
      includes: service.includes,
      monthlyRevenue: formatCurrency(serviceRevenue, profile.country),
      monthlyBookings: bookings,
      avgRating: (4.5 + Math.random() * 0.4).toFixed(1),
    };
  });
  
  const scaledClients = OTHER_BUSINESS.clients.map(c => ({
    ...c,
    value: formatCurrency(c.value * (monthlyRevenue / 10000), profile.country),
  }));
  
  return {
    businessName: OTHER_BUSINESS.businessName,
    businessType: OTHER_BUSINESS.businessType,
    revenue: formatCurrency(monthlyRevenue, profile.country),
    margin: `${(65 + stageMultiplier * 10).toFixed(0)}%`,
    monthlyBookings: monthlyBookings.toLocaleString('en-US'),
    avgProjectValue: formatCurrency(avgProjectValue, profile.country),
    clientSatisfaction: `${clientSatisfaction.toFixed(1)}/5`,
    repeatClients: `${repeatClients.toFixed(0)}%`,
    referralRate: `${referralRate.toFixed(0)}%`,
    portfolioItems: OTHER_BUSINESS.portfolio.totalShots.toLocaleString('en-US'),
    publishedGalleries: OTHER_BUSINESS.portfolio.publishedGalleries,
    avgRating: OTHER_BUSINESS.portfolio.avgRating,
    reviewCount: OTHER_BUSINESS.portfolio.clientReviews,
    services: serviceBreakdown,
    recentClients: scaledClients,
    equipment: OTHER_BUSINESS.equipment,
    bookingLeadTime: `${Math.floor(7 + stageMultiplier * 14)} days avg`,
    utilization: `${(55 + stageMultiplier * 20).toFixed(0)}%`,
    enquiryConversion: `${(25 + stageMultiplier * 12).toFixed(0)}%`,
  };
}

// ============================================================================
// MAIN EXPORT FUNCTIONS
// ============================================================================

export function generateMockData(
  profile: BusinessProfile,
  connectedProviders: string[]
): any {
  const businessType = profile.businessType?.toLowerCase() || "local";
  
  let mockData: any = {};
  
  if (businessType.includes("ecommerce") || businessType.includes("shopify")) {
    mockData = generateEcommerceMockData(profile);
  } else if (businessType.includes("saas")) {
    mockData = generateSaasMockData(profile);
  } else if (businessType.includes("agency") || businessType.includes("service")) {
    mockData = generateAgencyMockData(profile);
  } else if (businessType.includes("coaching") || businessType.includes("education")) {
    mockData = generateCoachingMockData(profile);
  } else if (businessType.includes("other") || businessType.includes("freelance")) {
    mockData = generateOtherMockData(profile);
  } else {
    mockData = generateLocalBusinessMockData(profile);
  }
  
  mockData.connectedTools = connectedProviders;
  mockData.dataSource = `Generated from ${connectedProviders.join(", ")} integration${connectedProviders.length > 1 ? "s" : ""}`;
  mockData.sectorType = businessType;
  
  return mockData;
}

/**
 * Generate detailed data for specific integrations
 * Now with sector-specific context
 */
export function generateIntegrationSpecificData(provider: string, profile: BusinessProfile): any {
  const monthlyRevenue = parseRevenue(profile.monthlyRevenue);
  const stageMultiplier = STAGE_MULTIPLIERS[profile.businessStage] || 1.0;
  const providerLower = provider.toLowerCase();
  const businessType = profile.businessType?.toLowerCase() || "local";
  
  // ===== SHOPIFY API (E-commerce focused) =====
  if (providerLower.includes("shopify")) {
    const orders = Math.floor(monthlyRevenue / 85);
    return {
      store: {
        storeName: ECOMMERCE_PRODUCTS.storeName,
        productCount: ECOMMERCE_PRODUCTS.products.length.toString(),
        orderCount: orders.toLocaleString('en-US'),
        avgOrderValue: formatCurrency(Math.round(monthlyRevenue / Math.max(orders, 1)), profile.country),
        conversionRate: `${(1.8 + stageMultiplier * 0.5).toFixed(2)}%`,
        cartAbandonmentRate: `${(72 - stageMultiplier * 8).toFixed(1)}%`,
        topProducts: ECOMMERCE_PRODUCTS.products.slice(0, 3).map((p, idx) => ({
          name: p.name,
          sku: p.sku,
          unitsSold: Math.floor((monthlyRevenue * [0.32, 0.24, 0.18][idx]) / p.avgPrice),
          price: formatCurrency(p.avgPrice, profile.country),
          revenue: formatCurrency(monthlyRevenue * [0.32, 0.24, 0.18][idx], profile.country),
        })),
      },
      lastSync: new Date().toISOString(),
    };
  }
  
  // ===== GOOGLE ANALYTICS 4 API =====
  if (providerLower.includes("google") && providerLower.includes("analytic")) {
    const traffic = Math.floor(monthlyRevenue * 0.6);
    const topPages = businessType.includes("ecommerce") 
      ? ["/products/hoodie", "/collections/new", "/cart"]
      : businessType.includes("saas")
      ? ["/pricing", "/features", "/demo"]
      : businessType.includes("agency")
      ? ["/services", "/portfolio", "/contact"]
      : ["/menu", "/about", "/location"];
    
    return {
      analytics: {
        monthlyTraffic: traffic.toLocaleString('en-US'),
        uniqueUsers: Math.floor(traffic * 0.72).toLocaleString('en-US'),
        sessions: Math.floor(traffic * 1.25).toLocaleString('en-US'),
        bounceRate: `${(62 - stageMultiplier * 8).toFixed(1)}%`,
        avgSessionDuration: `${(2 + stageMultiplier).toFixed(0)}:38`,
        pagesPerSession: (2.8 + stageMultiplier * 0.5).toFixed(1),
        conversions: Math.floor(traffic * 0.025).toLocaleString('en-US'),
        conversionRate: `${(2.5 + stageMultiplier * 0.8).toFixed(2)}%`,
        topPages: topPages.map((page, idx) => ({
          page,
          views: Math.floor(traffic * [0.25, 0.18, 0.12][idx]).toLocaleString('en-US'),
        })),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== HUBSPOT CRM =====
  if (providerLower.includes("hubspot")) {
    let contacts, deals, avgDealValue;
    
    if (businessType.includes("agency")) {
      contacts = AGENCY_SERVICES.clients.length * Math.floor(monthlyRevenue / 5000);
      deals = Math.floor(contacts * 0.15);
      avgDealValue = monthlyRevenue / Math.max(deals, 1) * 3;
    } else if (businessType.includes("saas")) {
      contacts = Math.floor(monthlyRevenue / 20);
      deals = Math.floor(contacts * 0.08);
      avgDealValue = SAAS_PRODUCT.plans[1].annualPrice;
    } else if (businessType.includes("coaching")) {
      contacts = Math.floor(monthlyRevenue / 100);
      deals = Math.floor(contacts * 0.22);
      avgDealValue = COACHING_BUSINESS.programs[0].price;
    } else {
      contacts = Math.floor(monthlyRevenue / 50);
      deals = Math.floor(contacts * 0.12);
      avgDealValue = 5000 * stageMultiplier;
    }
    
    return {
      crm: {
        totalContacts: contacts.toLocaleString('en-US'),
        newContactsThisMonth: Math.floor(contacts * 0.15).toLocaleString('en-US'),
        dealsInPipeline: deals.toLocaleString('en-US'),
        avgDealValue: formatCurrency(avgDealValue, profile.country),
        pipelineValue: formatCurrency(deals * avgDealValue, profile.country),
        dealClosureRate: `${(18 + stageMultiplier * 12).toFixed(1)}%`,
        avgDealCycle: `${(21 - stageMultiplier * 5).toFixed(0)} days`,
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== XERO ACCOUNTING =====
  if (providerLower.includes("xero")) {
    const expenses = Math.floor(monthlyRevenue * (0.45 - stageMultiplier * 0.08));
    let invoiceData;
    
    if (businessType.includes("agency")) {
      invoiceData = {
        invoicesSent: AGENCY_SERVICES.clients.length * 2,
        avgInvoiceValue: formatCurrency(monthlyRevenue / (AGENCY_SERVICES.clients.length * 2), profile.country),
      };
    } else if (businessType.includes("coaching")) {
      invoiceData = {
        invoicesSent: Math.floor(monthlyRevenue / COACHING_BUSINESS.programs[0].price),
        avgInvoiceValue: formatCurrency(COACHING_BUSINESS.programs[0].price, profile.country),
      };
    } else {
      invoiceData = {
        invoicesSent: Math.floor(monthlyRevenue / 500),
        avgInvoiceValue: formatCurrency(500, profile.country),
      };
    }
    
    return {
      financials: {
        monthlyRevenue: formatCurrency(monthlyRevenue, profile.country),
        monthlyExpenses: formatCurrency(expenses, profile.country),
        grossProfit: formatCurrency(monthlyRevenue - expenses, profile.country),
        grossMargin: `${(((monthlyRevenue - expenses) / monthlyRevenue) * 100).toFixed(1)}%`,
        ...invoiceData,
        invoicesPaid: Math.floor(invoiceData.invoicesSent * 0.82).toLocaleString('en-US'),
        overdueInvoices: Math.floor(invoiceData.invoicesSent * 0.08),
        outstandingValue: formatCurrency(monthlyRevenue * 0.22, profile.country),
        cashOnHand: formatCurrency(monthlyRevenue * 1.5, profile.country),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== QUICKBOOKS =====
  if (providerLower.includes("quickbooks")) {
    const expenses = Math.floor(monthlyRevenue * (0.42 - stageMultiplier * 0.06));
    
    return {
      accounting: {
        monthlyRevenue: formatCurrency(monthlyRevenue, profile.country),
        monthlyExpenses: formatCurrency(expenses, profile.country),
        netIncome: formatCurrency(monthlyRevenue - expenses, profile.country),
        profitMargin: `${(((monthlyRevenue - expenses) / monthlyRevenue) * 100).toFixed(1)}%`,
        accountsReceivable: formatCurrency(monthlyRevenue * 0.28, profile.country),
        accountsPayable: formatCurrency(expenses * 0.18, profile.country),
        cashBalance: formatCurrency(monthlyRevenue * 1.8, profile.country),
        ytdRevenue: formatCurrency(monthlyRevenue * 11, profile.country),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== SAGE =====
  if (providerLower.includes("sage")) {
    const teamSize = parseInt(profile.teamSize || "5") || 5;
    const payrollCost = monthlyRevenue * 0.35;
    
    return {
      payroll: {
        employeeCount: teamSize.toLocaleString('en-US'),
        monthlyPayroll: formatCurrency(payrollCost, profile.country),
        avgSalary: formatCurrency(payrollCost / teamSize, profile.country),
        payrollTaxes: formatCurrency(payrollCost * 0.15, profile.country),
        benefitsCost: formatCurrency(payrollCost * 0.12, profile.country),
        totalLaborCost: formatCurrency(payrollCost * 1.27, profile.country),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== MAILCHIMP =====
  if (providerLower.includes("mailchimp")) {
    const subscribers = Math.floor(monthlyRevenue / 8);
    
    return {
      email: {
        listSize: subscribers.toLocaleString('en-US'),
        newSubscribersThisMonth: Math.floor(subscribers * 0.08).toLocaleString('en-US'),
        campaignsThisMonth: Math.floor(4 + stageMultiplier * 2).toLocaleString('en-US'),
        avgOpenRate: `${(22 + stageMultiplier * 6).toFixed(1)}%`,
        avgClickRate: `${(2.5 + stageMultiplier * 1.2).toFixed(1)}%`,
        unsubscribeRate: `${(0.4 + Math.random() * 0.3).toFixed(2)}%`,
        revenueFromEmail: formatCurrency(monthlyRevenue * 0.15, profile.country),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== STRIPE PAYMENTS =====
  if (providerLower.includes("stripe") || providerLower.includes("payment")) {
    const transactions = Math.floor(monthlyRevenue / 120);
    
    return {
      payments: {
        monthlyVolumeProcessed: formatCurrency(monthlyRevenue, profile.country),
        transactionCount: transactions.toLocaleString('en-US'),
        avgTransactionValue: formatCurrency(Math.round(monthlyRevenue / Math.max(transactions, 1)), profile.country),
        successRate: `${(98.5 + stageMultiplier * 0.8).toFixed(1)}%`,
        failedPayments: Math.floor(transactions * 0.015).toLocaleString('en-US'),
        refundsIssued: Math.floor(transactions * 0.02).toLocaleString('en-US'),
        refundValue: formatCurrency(monthlyRevenue * 0.018, profile.country),
        processingFees: formatCurrency(monthlyRevenue * 0.029, profile.country),
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== GOOGLE ADS =====
  if (providerLower.includes("google") && providerLower.includes("ad")) {
    const monthlySpend = monthlyRevenue * 0.22;
    const clicks = Math.floor(monthlySpend / 1.4);
    const conversions = Math.floor(clicks * 0.035);
    
    return {
      campaigns: {
        totalSpend: formatCurrency(monthlySpend, profile.country),
        clicks: clicks.toLocaleString('en-US'),
        impressions: Math.floor(clicks * 5.5).toLocaleString('en-US'),
        ctr: `${(0.55 + stageMultiplier * 0.2).toFixed(2)}%`,
        avgCpc: formatCurrency(1.4 - stageMultiplier * 0.1, profile.country),
        conversions: conversions.toLocaleString('en-US'),
        conversionRate: `${((conversions / clicks) * 100).toFixed(2)}%`,
        costPerConversion: formatCurrency(monthlySpend / Math.max(conversions, 1), profile.country),
        roas: `${((monthlyRevenue * 0.3) / monthlySpend).toFixed(1)}x`,
      },
      lastSync: new Date().toISOString(),
    };
  }

  // ===== META/FACEBOOK ADS =====
  if (providerLower.includes("facebook") || providerLower.includes("meta")) {
    const monthlySpend = monthlyRevenue * 0.18;
    const clicks = Math.floor(monthlySpend / 1.1);
    const conversions = Math.floor(clicks * 0.028);
    
    return {
      campaigns: {
        totalSpend: formatCurrency(monthlySpend, profile.country),
        impressions: Math.floor(monthlyRevenue * 2.8).toLocaleString('en-US'),
        reach: Math.floor(monthlyRevenue * 2.2).toLocaleString('en-US'),
        clicks: clicks.toLocaleString('en-US'),
        ctr: `${(0.45 + stageMultiplier * 0.15).toFixed(2)}%`,
        conversions: conversions.toLocaleString('en-US'),
        costPerResult: formatCurrency(monthlySpend / Math.max(conversions, 1), profile.country),
        roas: `${((monthlyRevenue * 0.25) / monthlySpend).toFixed(1)}x`,
      },
      lastSync: new Date().toISOString(),
    };
  }

  // Default fallback
  return {
    generic: {
      status: "connected",
      lastSync: new Date().toISOString(),
      dataPoints: Math.floor(monthlyRevenue / 100).toLocaleString('en-US'),
    },
  };
}
