import type { integrationConnections } from "@shared/schema";

type IntegrationConnection = typeof integrationConnections.$inferSelect;

/**
 * Data fetching functions for connected integrations
 * Each function takes the user's access token and returns their business data
 */

export async function fetchXeroData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("Xero access token not available");
  }

  // Get tenant ID - required for Xero API calls
  let tenantId = (integration as any).tenantId;
  
  // If no tenant ID stored, fetch it from connections API
  if (!tenantId) {
    try {
      const connectionsResponse = await fetch('https://api.xero.com/connections', {
        headers: {
          'Authorization': `Bearer ${integration.accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (connectionsResponse.ok) {
        const connections = await connectionsResponse.json();
        if (connections && connections.length > 0) {
          tenantId = connections[0].tenantId;
          console.log('Fetched Xero tenant ID:', tenantId);
        }
      }
    } catch (error) {
      console.error('Error fetching Xero connections:', error);
    }
  }

  if (!tenantId) {
    throw new Error("Xero tenant ID not available. Please reconnect Xero.");
  }

  try {
    // Xero API endpoints for business data - require xero-tenant-id header
    const headers: Record<string, string> = {
      Authorization: `Bearer ${integration.accessToken}`,
      "Content-Type": "application/json",
      "xero-tenant-id": tenantId,
    };

    console.log('Fetching Xero data with tenant ID:', tenantId);

    // Fetch invoices
    const invoicesResponse = await fetch(
      "https://api.xero.com/api.xro/2.0/Invoices",
      { headers }
    );
    
    if (!invoicesResponse.ok) {
      const errorText = await invoicesResponse.text();
      console.error('Xero invoices API error:', invoicesResponse.status, errorText);
      throw new Error(`Xero API error: ${invoicesResponse.status}`);
    }
    
    const invoices = await invoicesResponse.json();
    console.log('Xero invoices fetched:', invoices.Invoices?.length || 0);

    // Fetch contacts (customers)
    const contactsResponse = await fetch(
      "https://api.xero.com/api.xro/2.0/Contacts",
      { headers }
    );
    
    if (!contactsResponse.ok) {
      console.error('Xero contacts API error:', contactsResponse.status);
    }
    const contacts = contactsResponse.ok ? await contactsResponse.json() : { Contacts: [] };
    console.log('Xero contacts fetched:', contacts.Contacts?.length || 0);

    // Fetch accounts (financial data)
    const accountsResponse = await fetch(
      "https://api.xero.com/api.xro/2.0/Accounts",
      { headers }
    );
    
    if (!accountsResponse.ok) {
      console.error('Xero accounts API error:', accountsResponse.status);
    }
    const accounts = accountsResponse.ok ? await accountsResponse.json() : { Accounts: [] };
    console.log('Xero accounts fetched:', accounts.Accounts?.length || 0);

    return {
      invoices: invoices.Invoices || [],
      contacts: contacts.Contacts || [],
      accounts: accounts.Accounts || [],
      totalInvoiceValue: (invoices.Invoices || []).reduce(
        (sum: number, inv: any) => sum + (inv.Total || 0),
        0
      ),
    };
  } catch (error) {
    console.error("Error fetching Xero data:", error);
    throw error;
  }
}

export async function fetchShopifyData(
  integration: IntegrationConnection,
  shopDomain: string
) {
  if (!integration.accessToken) {
    throw new Error("Shopify access token not available");
  }

  try {
    const headers = {
      "X-Shopify-Access-Token": integration.accessToken,
      "Content-Type": "application/json",
    };

    // Fetch orders
    const ordersResponse = await fetch(
      `https://${shopDomain}/admin/api/2024-01/graphql.json`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          query: `
            query {
              orders(first: 10) {
                edges {
                  node {
                    id
                    createdAt
                    totalPriceSet { shopMoney { amount } }
                    customer { email }
                  }
                }
              }
            }
          `,
        }),
      }
    );
    const ordersData = await ordersResponse.json();

    // Fetch products
    const productsResponse = await fetch(
      `https://${shopDomain}/admin/api/2024-01/graphql.json`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          query: `
            query {
              products(first: 10) {
                edges {
                  node {
                    id
                    title
                    totalInventory
                    variants(first: 5) {
                      edges {
                        node {
                          price
                          inventoryQuantity
                        }
                      }
                    }
                  }
                }
              }
            }
          `,
        }),
      }
    );
    const productsData = await productsResponse.json();

    return {
      orders: ordersData.data?.orders?.edges || [],
      products: productsData.data?.products?.edges || [],
    };
  } catch (error) {
    console.error("Error fetching Shopify data:", error);
    throw error;
  }
}

export async function fetchHubSpotData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("HubSpot access token not available");
  }

  try {
    const headers = {
      Authorization: `Bearer ${integration.accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch contacts
    const contactsResponse = await fetch(
      "https://api.hubapi.com/crm/v3/objects/contacts?limit=100&properties=firstname,lastname,email,hs_lead_status,lifecyclestage",
      { headers }
    );
    const contacts = await contactsResponse.json();

    // Fetch deals
    const dealsResponse = await fetch(
      "https://api.hubapi.com/crm/v3/objects/deals?limit=100&properties=dealname,dealstage,amount,closedate",
      { headers }
    );
    const deals = await dealsResponse.json();

    // Fetch companies
    const companiesResponse = await fetch(
      "https://api.hubapi.com/crm/v3/objects/companies?limit=100&properties=name,industry,numberofemployees,annualrevenue",
      { headers }
    );
    const companies = await companiesResponse.json();

    return {
      contacts: contacts.results || [],
      deals: deals.results || [],
      companies: companies.results || [],
      totalDealValue: (deals.results || []).reduce(
        (sum: number, deal: any) =>
          sum + (deal.properties?.amount ? parseInt(deal.properties.amount) : 0),
        0
      ),
    };
  } catch (error) {
    console.error("Error fetching HubSpot data:", error);
    throw error;
  }
}

export async function fetchMailchimpData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("Mailchimp access token not available");
  }

  try {
    // Mailchimp API uses the token directly, extract server prefix from token
    const serverPrefix = integration.accessToken?.split("-").pop() || "us1";
    const headers = {
      Authorization: `Bearer ${integration.accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch lists
    const listsResponse = await fetch(
      `https://${serverPrefix}.api.mailchimp.com/3.0/lists?count=10`,
      { headers }
    );
    const lists = await listsResponse.json();

    // Fetch campaigns
    const campaignsResponse = await fetch(
      `https://${serverPrefix}.api.mailchimp.com/3.0/campaigns?count=10`,
      { headers }
    );
    const campaigns = await campaignsResponse.json();

    return {
      lists: lists.lists || [],
      campaigns: campaigns.campaigns || [],
      totalSubscribers: (lists.lists || []).reduce(
        (sum: number, list: any) => sum + (list.stats?.member_count || 0),
        0
      ),
    };
  } catch (error) {
    console.error("Error fetching Mailchimp data:", error);
    throw error;
  }
}

export async function fetchGoogleAnalyticsData(
  integration: IntegrationConnection,
  propertyId: string
) {
  if (!integration.accessToken) {
    throw new Error("Google Analytics access token not available");
  }

  try {
    const headers = {
      Authorization: `Bearer ${integration.accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch basic metrics
    const response = await fetch(
      "https://analyticsreporting.googleapis.com/v4/reports:batchGet",
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          reportRequests: [
            {
              viewId: propertyId,
              dateRanges: [
                {
                  startDate: "30daysAgo",
                  endDate: "today",
                },
              ],
              metrics: [
                { expression: "ga:users" },
                { expression: "ga:sessions" },
                { expression: "ga:pageviews" },
                { expression: "ga:bounceRate" },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    const report = data.reports?.[0];

    return {
      users: report?.data?.totals?.[0]?.values?.[0] || 0,
      sessions: report?.data?.totals?.[0]?.values?.[1] || 0,
      pageviews: report?.data?.totals?.[0]?.values?.[2] || 0,
      bounceRate: report?.data?.totals?.[0]?.values?.[3] || 0,
    };
  } catch (error) {
    console.error("Error fetching Google Analytics data:", error);
    throw error;
  }
}

export async function fetchStripeData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("Stripe access token not available");
  }

  try {
    const headers = {
      Authorization: `Bearer ${integration.accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch charges
    const chargesResponse = await fetch("https://api.stripe.com/v1/charges?limit=100", {
      headers,
    });
    const charges = await chargesResponse.json();

    // Fetch customers
    const customersResponse = await fetch(
      "https://api.stripe.com/v1/customers?limit=100",
      { headers }
    );
    const customers = await customersResponse.json();

    // Fetch balance
    const balanceResponse = await fetch("https://api.stripe.com/v1/balance", {
      headers,
    });
    const balance = await balanceResponse.json();

    return {
      charges: charges.data || [],
      customers: customers.data || [],
      balance: balance.available || [],
      totalRevenue: (charges.data || []).reduce(
        (sum: number, charge: any) =>
          charge.paid ? sum + (charge.amount / 100) : sum,
        0
      ),
    };
  } catch (error) {
    console.error("Error fetching Stripe data:", error);
    throw error;
  }
}

export async function fetchQuickBooksData(
  integration: IntegrationConnection,
  realmId: string
) {
  if (!integration.accessToken) {
    throw new Error("QuickBooks access token not available");
  }

  try {
    const headers = {
      Authorization: `Bearer ${integration.accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch invoices
    const invoicesResponse = await fetch(
      `https://quickbooks.api.intuit.com/v2/company/${realmId}/query?query=select * from Invoice`,
      { headers }
    );
    const invoices = await invoicesResponse.json();

    // Fetch customers
    const customersResponse = await fetch(
      `https://quickbooks.api.intuit.com/v2/company/${realmId}/query?query=select * from Customer`,
      { headers }
    );
    const customers = await customersResponse.json();

    return {
      invoices: invoices.QueryResponse?.Invoice || [],
      customers: customers.QueryResponse?.Customer || [],
    };
  } catch (error) {
    console.error("Error fetching QuickBooks data:", error);
    throw error;
  }
}

export async function fetchSageData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("Sage access token not available");
  }

  try {
    const headers = {
      Authorization: `Bearer ${integration.accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch sales invoices
    const invoicesResponse = await fetch(
      "https://api.columbus.sage.com/v3.1/sales_invoices",
      { headers }
    );
    const invoices = await invoicesResponse.json();

    // Fetch contacts
    const contactsResponse = await fetch(
      "https://api.columbus.sage.com/v3.1/contacts",
      { headers }
    );
    const contacts = await contactsResponse.json();

    return {
      invoices: invoices.results || [],
      contacts: contacts.results || [],
    };
  } catch (error) {
    console.error("Error fetching Sage data:", error);
    throw error;
  }
}

/**
 * Generic fetcher that dispatches to provider-specific functions
 */
export async function fetchIntegrationData(
  provider: string,
  integration: IntegrationConnection,
  additionalParams?: Record<string, any>
) {
  switch (provider.toLowerCase()) {
    case "xero":
      return fetchXeroData(integration);
    case "shopify":
      return fetchShopifyData(
        integration,
        additionalParams?.shopDomain || ""
      );
    case "hubspot":
      return fetchHubSpotData(integration);
    case "mailchimp":
      return fetchMailchimpData(integration);
    case "googleanalytics":
      return fetchGoogleAnalyticsData(
        integration,
        additionalParams?.propertyId || ""
      );
    case "stripe":
      return fetchStripeData(integration);
    case "quickbooks":
      return fetchQuickBooksData(
        integration,
        additionalParams?.realmId || ""
      );
    case "sage":
      return fetchSageData(integration);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
