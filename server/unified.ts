import { UnifiedTo } from "@unified-api/typescript-sdk";

const UNIFIED_API_KEY = process.env.UNIFIED_API_KEY;
const UNIFIED_WORKSPACE_ID = process.env.UNIFIED_WORKSPACE_ID;

// Initialize Unified.to client
let unifiedClient: UnifiedTo | null = null;

export function getUnifiedClient(): UnifiedTo | null {
  if (!UNIFIED_API_KEY) {
    console.log("⚠️ Unified.to not configured - UNIFIED_API_KEY required");
    return null;
  }

  if (!unifiedClient) {
    // Debug: check API key format
    console.log(`🔑 UNIFIED_API_KEY starts with: ${UNIFIED_API_KEY.substring(0, 20)}...`);
    console.log(`🔑 UNIFIED_API_KEY length: ${UNIFIED_API_KEY.length}`);
    console.log(`🔑 UNIFIED_WORKSPACE_ID: ${UNIFIED_WORKSPACE_ID}`);
    
    unifiedClient = new UnifiedTo({
      security: {
        jwt: UNIFIED_API_KEY,
      },
    });
    console.log("✅ Unified.to client initialized");
  }

  return unifiedClient;
}

export function isUnifiedConfigured(): boolean {
  return !!(UNIFIED_API_KEY && UNIFIED_WORKSPACE_ID);
}

export function getUnifiedWorkspaceId(): string | undefined {
  return UNIFIED_WORKSPACE_ID;
}

// Providers that should use Unified.to (not direct OAuth)
// Xero and HubSpot are excluded as they have direct OAuth already
// Google Analytics is excluded as it requires direct Google OAuth for real data
export const UNIFIED_PROVIDERS = [
  "shopify",
  "mailchimp", 
  "quickbooks",
  "sage",
  "stripe_connect",
  "woocommerce",
  "bigcommerce",
  "freshbooks",
  "wave",
  "klaviyo",
  "activecampaign",
] as const;

export type UnifiedProvider = typeof UNIFIED_PROVIDERS[number];

export function isUnifiedProvider(provider: string): provider is UnifiedProvider {
  return UNIFIED_PROVIDERS.includes(provider as UnifiedProvider);
}

// Map our provider names to Unified.to integration types
export const UNIFIED_INTEGRATION_MAP: Record<string, string> = {
  shopify: "shopify",
  mailchimp: "mailchimp",
  quickbooks: "quickbooks",
  sage: "sage",
  stripe_connect: "stripe",
  woocommerce: "woocommerce",
  bigcommerce: "bigcommerce",
  freshbooks: "freshbooks",
  wave: "wave",
  klaviyo: "klaviyo",
  activecampaign: "activecampaign",
};

// Category mapping for Unified.to API calls
export const UNIFIED_CATEGORY_MAP: Record<string, string> = {
  shopify: "commerce",
  woocommerce: "commerce",
  bigcommerce: "commerce",
  mailchimp: "martech",
  klaviyo: "martech",
  activecampaign: "martech",
  quickbooks: "accounting",
  sage: "accounting",
  freshbooks: "accounting",
  wave: "accounting",
  stripe_connect: "payment",
};

/**
 * Generate the Unified.to embedded auth URL for a user to connect an integration
 */
export async function generateUnifiedAuthUrl(
  provider: string,
  workspaceId: number,
  successRedirectUrl: string,
  failureRedirectUrl: string
): Promise<string | null> {
  const unifiedWorkspaceId = getUnifiedWorkspaceId();

  if (!unifiedWorkspaceId) {
    console.error("Unified.to workspace ID not configured");
    return null;
  }

  const integrationName = UNIFIED_INTEGRATION_MAP[provider];
  if (!integrationName) {
    console.error(`Unknown Unified.to provider: ${provider}`);
    return null;
  }

  // Generate the auth URL using api.unified.to
  // The external_xref links this connection to our workspace
  const externalId = `workspace_${workspaceId}`;
  
  // Unified.to authorization URL format - redirect=1 is required for proper OAuth redirect
  const authUrl = `https://api.unified.to/unified/integration/auth/${unifiedWorkspaceId}/${integrationName}?redirect=1&external_xref=${externalId}&success_redirect=${encodeURIComponent(successRedirectUrl)}&failure_redirect=${encodeURIComponent(failureRedirectUrl)}`;
  
  console.log(`Generated Unified.to auth URL for ${provider}:`, authUrl);
  return authUrl;
}

/**
 * List all connections for a workspace from Unified.to
 */
export async function listUnifiedConnections(workspaceId: number) {
  const client = getUnifiedClient();
  if (!client) return [];

  try {
    const externalId = `workspace_${workspaceId}`;
    const connections = await client.connection.listUnifiedConnections({
      externalXref: externalId,
    });
    
    return connections || [];
  } catch (error) {
    console.error("Error listing Unified.to connections:", error);
    return [];
  }
}

/**
 * Get a specific connection by ID
 */
export async function getUnifiedConnection(connectionId: string) {
  const client = getUnifiedClient();
  if (!client) return null;

  try {
    const connection = await client.connection.getUnifiedConnection({
      id: connectionId,
    });
    
    return connection;
  } catch (error) {
    console.error("Error getting Unified.to connection:", error);
    return null;
  }
}

/**
 * Remove a connection
 */
export async function removeUnifiedConnection(connectionId: string): Promise<boolean> {
  const client = getUnifiedClient();
  if (!client) return false;

  try {
    await client.connection.removeUnifiedConnection({
      id: connectionId,
    });
    return true;
  } catch (error) {
    console.error("Error removing Unified.to connection:", error);
    return false;
  }
}

/**
 * Fetch e-commerce data (orders, products) via Unified.to
 */
export async function fetchUnifiedCommerceData(connectionId: string) {
  const client = getUnifiedClient();
  if (!client) return null;

  try {
    console.log(`📦 Fetching commerce data from Unified.to connection: ${connectionId}`);

    // Fetch products/items
    const items = await client.commerce.listCommerceItems({
      connectionId,
      limit: 50,
    });

    // Fetch collections
    const collections = await client.commerce.listCommerceCollections({
      connectionId,
      limit: 50,
    });

    const result = {
      products: items || [],
      collections: collections || [],
      totalProducts: (items || []).length,
      totalCollections: (collections || []).length,
    };

    console.log(`✅ Unified.to commerce data fetched:`, {
      products: result.totalProducts,
      collections: result.totalCollections,
    });

    return result;
  } catch (error) {
    console.error("Error fetching Unified.to commerce data:", error);
    throw error;
  }
}

/**
 * Fetch accounting data (invoices, customers, accounts) via Unified.to
 */
export async function fetchUnifiedAccountingData(connectionId: string) {
  const client = getUnifiedClient();
  if (!client) return null;

  try {
    console.log(`💰 Fetching accounting data from Unified.to connection: ${connectionId}`);

    // Fetch invoices
    const invoices = await client.accounting.listAccountingInvoices({
      connectionId,
      limit: 50,
    });

    // Fetch contacts/customers
    const contacts = await client.accounting.listAccountingContacts({
      connectionId,
      limit: 50,
    });

    // Fetch accounts
    const accounts = await client.accounting.listAccountingAccounts({
      connectionId,
      limit: 50,
    });

    const invoiceList = invoices || [];
    const contactList = contacts || [];
    const accountList = accounts || [];

    const result = {
      invoices: invoiceList,
      contacts: contactList,
      accounts: accountList,
      totalInvoiceValue: invoiceList.reduce((sum: number, inv: any) => sum + (inv.totalAmount || 0), 0),
      totalInvoices: invoiceList.length,
      totalContacts: contactList.length,
    };

    console.log(`✅ Unified.to accounting data fetched:`, {
      invoices: result.totalInvoices,
      contacts: result.totalContacts,
      accounts: accountList.length,
    });

    return result;
  } catch (error) {
    console.error("Error fetching Unified.to accounting data:", error);
    throw error;
  }
}

/**
 * Fetch marketing data (lists, campaigns, contacts) via Unified.to
 */
export async function fetchUnifiedMartechData(connectionId: string) {
  const client = getUnifiedClient();
  if (!client) return null;

  try {
    console.log(`📧 Fetching martech data from Unified.to connection: ${connectionId}`);

    // Fetch lists
    const lists = await client.martech.listMartechLists({
      connectionId,
      limit: 50,
    });

    const listArray = lists || [];

    // Fetch members from first list if available
    let members: any[] = [];
    
    if (listArray.length > 0 && listArray[0].id) {
      try {
        const membersResult = await client.martech.listMartechMembers({
          connectionId,
          listId: listArray[0].id,
          limit: 100,
        });
        members = membersResult || [];
      } catch (e) {
        console.log("Could not fetch martech members:", e);
      }
    }

    const result = {
      lists: listArray,
      members,
      totalLists: listArray.length,
      totalSubscribers: members.length,
    };

    console.log(`✅ Unified.to martech data fetched:`, {
      lists: result.totalLists,
      subscribers: result.totalSubscribers,
    });

    return result;
  } catch (error) {
    console.error("Error fetching Unified.to martech data:", error);
    throw error;
  }
}

/**
 * Fetch payment data via Unified.to
 */
export async function fetchUnifiedPaymentData(connectionId: string) {
  const client = getUnifiedClient();
  if (!client) return null;

  try {
    console.log(`💳 Fetching payment data from Unified.to connection: ${connectionId}`);

    // Fetch payments
    const payments = await client.payment.listPaymentPayments({
      connectionId,
      limit: 50,
    });

    const paymentList = payments || [];

    const result = {
      payments: paymentList,
      totalPayments: paymentList.length,
      totalPaymentValue: paymentList.reduce((sum: number, p: any) => sum + (p.amount || 0), 0),
    };

    console.log(`✅ Unified.to payment data fetched:`, {
      payments: result.totalPayments,
      totalValue: result.totalPaymentValue,
    });

    return result;
  } catch (error) {
    console.error("Error fetching Unified.to payment data:", error);
    throw error;
  }
}

/**
 * Main function to fetch data from a Unified.to connection based on provider category
 */
export async function fetchUnifiedData(connectionId: string, provider: string) {
  const category = UNIFIED_CATEGORY_MAP[provider];

  switch (category) {
    case "commerce":
      return fetchUnifiedCommerceData(connectionId);
    case "accounting":
      return fetchUnifiedAccountingData(connectionId);
    case "martech":
      return fetchUnifiedMartechData(connectionId);
    case "payment":
      return fetchUnifiedPaymentData(connectionId);
    default:
      console.warn(`Unknown category for provider ${provider}`);
      return null;
  }
}
