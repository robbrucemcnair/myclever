import type { integrationConnections } from "@shared/schema";

type IntegrationConnection = typeof integrationConnections.$inferSelect;

/**
 * Data fetching functions for connected integrations
 * Each function takes the user's access token and returns their business data
 */

// Callback to update tokens in database after refresh
type TokenUpdateCallback = (integrationId: number, newAccessToken: string, newRefreshToken: string, expiresAt: Date) => Promise<void>;

let tokenUpdateCallback: TokenUpdateCallback | null = null;

export function setTokenUpdateCallback(callback: TokenUpdateCallback) {
  tokenUpdateCallback = callback;
}

// Refresh Xero access token using refresh token
async function refreshXeroToken(integration: IntegrationConnection): Promise<{ accessToken: string; refreshToken: string; expiresAt: Date } | null> {
  if (!integration.refreshToken) {
    console.error('No refresh token available for Xero');
    return null;
  }

  const clientId = process.env.XERO_CLIENT_ID;
  const clientSecret = process.env.XERO_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error('Xero client credentials not configured');
    return null;
  }

  try {
    console.log('🔄 Refreshing Xero access token...');
    
    const tokenResponse = await fetch('https://identity.xero.com/connect/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: integration.refreshToken,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('Xero token refresh failed:', tokenResponse.status, errorText);
      return null;
    }

    const tokens = await tokenResponse.json();
    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);
    
    console.log('✅ Xero token refreshed successfully');
    
    // Update tokens in database
    if (tokenUpdateCallback) {
      await tokenUpdateCallback(integration.id, tokens.access_token, tokens.refresh_token, expiresAt);
    }

    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt,
    };
  } catch (error) {
    console.error('Error refreshing Xero token:', error);
    return null;
  }
}

export async function fetchXeroData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("Xero access token not available");
  }

  let accessToken = integration.accessToken;
  
  // Check if token is expired or about to expire (within 5 minutes)
  const now = new Date();
  const expiresAt = integration.expiresAt ? new Date(integration.expiresAt) : null;
  const isExpired = expiresAt && now >= expiresAt;
  const isAboutToExpire = expiresAt && (expiresAt.getTime() - now.getTime() < 5 * 60 * 1000);
  
  if (isExpired || isAboutToExpire) {
    console.log('🔄 Xero token expired or expiring soon, refreshing...');
    const newTokens = await refreshXeroToken(integration);
    if (newTokens) {
      accessToken = newTokens.accessToken;
    } else {
      throw new Error("Failed to refresh Xero token. Please reconnect Xero.");
    }
  }

  // Get tenant ID - required for Xero API calls
  let tenantId = (integration as any).tenantId;
  
  // If no tenant ID stored, fetch it from connections API
  if (!tenantId) {
    try {
      const connectionsResponse = await fetch('https://api.xero.com/connections', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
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
    // IMPORTANT: Must set Accept header to application/json otherwise Xero returns XML
    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "Accept": "application/json",
      "xero-tenant-id": tenantId,
    };

    console.log('Fetching Xero data with tenant ID:', tenantId);
    console.log('Using access token (first 20 chars):', accessToken.substring(0, 20) + '...');

    // Fetch invoices
    const invoicesResponse = await fetch(
      "https://api.xero.com/api.xro/2.0/Invoices",
      { headers }
    );
    
    console.log('📡 Xero API response status:', invoicesResponse.status);
    console.log('📡 Xero API response headers:', Object.fromEntries(invoicesResponse.headers.entries()));
    
    // If we get a 401 or any auth error, try refreshing the token and retry once
    if (invoicesResponse.status === 401 || invoicesResponse.status === 403) {
      console.log('🔄 Xero returned auth error, attempting token refresh...');
      const newTokens = await refreshXeroToken(integration);
      if (newTokens) {
        headers.Authorization = `Bearer ${newTokens.accessToken}`;
        const retryResponse = await fetch("https://api.xero.com/api.xro/2.0/Invoices", { headers });
        if (!retryResponse.ok) {
          const retryError = await retryResponse.text();
          console.error('Xero API error after refresh:', retryResponse.status, retryError);
          throw new Error("Xero API error after token refresh. Please reconnect Xero.");
        }
        const invoices = await retryResponse.json();
        console.log('✅ Xero invoices fetched after refresh:', invoices.Invoices?.length || 0);
        
        // Continue fetching other data with new token
        const contactsResponse = await fetch("https://api.xero.com/api.xro/2.0/Contacts", { headers });
        const contacts = contactsResponse.ok ? await contactsResponse.json() : { Contacts: [] };
        console.log('Xero contacts fetched:', contacts.Contacts?.length || 0);

        const accountsResponse = await fetch("https://api.xero.com/api.xro/2.0/Accounts", { headers });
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
      } else {
        throw new Error("Failed to refresh Xero token. Please reconnect Xero.");
      }
    }
    
    // Check content-type before parsing JSON
    const contentType = invoicesResponse.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      const responseBody = await invoicesResponse.text();
      console.error('❌ Xero returned non-JSON response:', {
        status: invoicesResponse.status,
        contentType,
        body: responseBody.substring(0, 500),
      });
      // If it's an HTML response, likely an auth error - try refresh
      if (responseBody.includes('<') || responseBody.includes('html')) {
        console.log('🔄 Detected HTML response, attempting token refresh...');
        const newTokens = await refreshXeroToken(integration);
        if (newTokens) {
          headers.Authorization = `Bearer ${newTokens.accessToken}`;
          const retryResponse = await fetch("https://api.xero.com/api.xro/2.0/Invoices", { headers });
          if (retryResponse.ok) {
            const invoices = await retryResponse.json();
            console.log('✅ Xero invoices fetched after HTML error refresh:', invoices.Invoices?.length || 0);
            
            const contactsResponse = await fetch("https://api.xero.com/api.xro/2.0/Contacts", { headers });
            const contacts = contactsResponse.ok ? await contactsResponse.json() : { Contacts: [] };
            
            const accountsResponse = await fetch("https://api.xero.com/api.xro/2.0/Accounts", { headers });
            const accounts = accountsResponse.ok ? await accountsResponse.json() : { Accounts: [] };

            return {
              invoices: invoices.Invoices || [],
              contacts: contacts.Contacts || [],
              accounts: accounts.Accounts || [],
              totalInvoiceValue: (invoices.Invoices || []).reduce(
                (sum: number, inv: any) => sum + (inv.Total || 0),
                0
              ),
            };
          }
        }
        throw new Error("Xero returned an error page. Please reconnect Xero.");
      }
      throw new Error(`Xero API returned non-JSON response: ${invoicesResponse.status}`);
    }
    
    if (!invoicesResponse.ok) {
      const errorText = await invoicesResponse.text();
      console.error('Xero invoices API error:', invoicesResponse.status, errorText);
      throw new Error(`Xero API error: ${invoicesResponse.status}`);
    }
    
    const invoices = await invoicesResponse.json();
    console.log('✅ Xero invoices fetched:', invoices.Invoices?.length || 0);
    
    // Log sample invoice data for verification
    if (invoices.Invoices && invoices.Invoices.length > 0) {
      const sampleInvoice = invoices.Invoices[0];
      console.log('📋 Sample Xero invoice:', {
        invoiceNumber: sampleInvoice.InvoiceNumber,
        contact: sampleInvoice.Contact?.Name,
        total: sampleInvoice.Total,
        status: sampleInvoice.Status,
      });
    }

    // Fetch contacts (customers)
    const contactsResponse = await fetch(
      "https://api.xero.com/api.xro/2.0/Contacts",
      { headers }
    );
    
    if (!contactsResponse.ok) {
      console.error('Xero contacts API error:', contactsResponse.status);
    }
    const contacts = contactsResponse.ok ? await contactsResponse.json() : { Contacts: [] };
    console.log('✅ Xero contacts fetched:', contacts.Contacts?.length || 0);

    // Fetch accounts (financial data)
    const accountsResponse = await fetch(
      "https://api.xero.com/api.xro/2.0/Accounts",
      { headers }
    );
    
    if (!accountsResponse.ok) {
      console.error('Xero accounts API error:', accountsResponse.status);
    }
    const accounts = accountsResponse.ok ? await accountsResponse.json() : { Accounts: [] };
    console.log('✅ Xero accounts fetched:', accounts.Accounts?.length || 0);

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

  console.log("🔵 Fetching HubSpot CRM data...");

  try {
    const headers = {
      Authorization: `Bearer ${integration.accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch contacts
    console.log("Fetching HubSpot contacts...");
    const contactsResponse = await fetch(
      "https://api.hubapi.com/crm/v3/objects/contacts?limit=100&properties=firstname,lastname,email,hs_lead_status,lifecyclestage,company,phone,city",
      { headers }
    );
    
    if (!contactsResponse.ok) {
      const errorText = await contactsResponse.text();
      console.error("HubSpot contacts API error:", contactsResponse.status, errorText);
      throw new Error(`HubSpot API error: ${contactsResponse.status}`);
    }
    
    const contacts = await contactsResponse.json();
    console.log(`✅ HubSpot contacts: ${contacts.results?.length || 0} found`);

    // Fetch deals
    console.log("Fetching HubSpot deals...");
    const dealsResponse = await fetch(
      "https://api.hubapi.com/crm/v3/objects/deals?limit=100&properties=dealname,dealstage,amount,closedate,pipeline,hs_deal_stage_probability",
      { headers }
    );
    
    if (!dealsResponse.ok) {
      const errorText = await dealsResponse.text();
      console.error("HubSpot deals API error:", dealsResponse.status, errorText);
      throw new Error(`HubSpot API error: ${dealsResponse.status}`);
    }
    
    const deals = await dealsResponse.json();
    console.log(`✅ HubSpot deals: ${deals.results?.length || 0} found`);

    // Fetch companies
    console.log("Fetching HubSpot companies...");
    const companiesResponse = await fetch(
      "https://api.hubapi.com/crm/v3/objects/companies?limit=100&properties=name,industry,numberofemployees,annualrevenue,city,country",
      { headers }
    );
    
    if (!companiesResponse.ok) {
      const errorText = await companiesResponse.text();
      console.error("HubSpot companies API error:", companiesResponse.status, errorText);
      throw new Error(`HubSpot API error: ${companiesResponse.status}`);
    }
    
    const companies = await companiesResponse.json();
    console.log(`✅ HubSpot companies: ${companies.results?.length || 0} found`);

    const result = {
      contacts: contacts.results || [],
      deals: deals.results || [],
      companies: companies.results || [],
      totalDealValue: (deals.results || []).reduce(
        (sum: number, deal: any) =>
          sum + (deal.properties?.amount ? parseFloat(deal.properties.amount) || 0 : 0),
        0
      ),
      totalContacts: contacts.results?.length || 0,
      totalCompanies: companies.results?.length || 0,
    };

    console.log("✅ HubSpot data fetched successfully:", {
      contactCount: result.totalContacts,
      dealCount: result.deals.length,
      companyCount: result.totalCompanies,
      totalDealValue: result.totalDealValue,
    });

    // GDPR: Don't log personal data - only log counts
    console.log("📋 HubSpot data summary: contacts:", result.contacts.length, "companies:", result.companies.length);

    return result;
  } catch (error) {
    console.error("❌ Error fetching HubSpot data:", error);
    throw error;
  }
}

export async function fetchMailchimpData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("Mailchimp access token not available");
  }

  // Datacenter is stored in tenantId field (e.g., "us1", "us2", etc.)
  const serverPrefix = integration.tenantId || "us1";
  console.log("Fetching Mailchimp data with datacenter:", serverPrefix);

  try {
    const headers = {
      Authorization: `OAuth ${integration.accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch lists (audiences)
    console.log(`Fetching Mailchimp lists from: https://${serverPrefix}.api.mailchimp.com/3.0/lists`);
    const listsResponse = await fetch(
      `https://${serverPrefix}.api.mailchimp.com/3.0/lists?count=10`,
      { headers }
    );
    
    if (!listsResponse.ok) {
      const errorText = await listsResponse.text();
      console.error("Mailchimp lists API error:", listsResponse.status, errorText);
      throw new Error(`Mailchimp API error: ${listsResponse.status}`);
    }
    
    const lists = await listsResponse.json();
    console.log("Mailchimp lists response:", JSON.stringify(lists).substring(0, 500));

    // Fetch campaigns
    console.log(`Fetching Mailchimp campaigns from: https://${serverPrefix}.api.mailchimp.com/3.0/campaigns`);
    const campaignsResponse = await fetch(
      `https://${serverPrefix}.api.mailchimp.com/3.0/campaigns?count=10&sort_field=send_time&sort_dir=DESC`,
      { headers }
    );
    
    if (!campaignsResponse.ok) {
      const errorText = await campaignsResponse.text();
      console.error("Mailchimp campaigns API error:", campaignsResponse.status, errorText);
      throw new Error(`Mailchimp API error: ${campaignsResponse.status}`);
    }
    
    const campaigns = await campaignsResponse.json();
    console.log("Mailchimp campaigns response:", JSON.stringify(campaigns).substring(0, 500));

    // Fetch campaign reports for sent campaigns (to get open/click rates)
    const campaignsWithReports = await Promise.all(
      (campaigns.campaigns || []).slice(0, 5).map(async (campaign: any) => {
        if (campaign.status === 'sent') {
          try {
            const reportResponse = await fetch(
              `https://${serverPrefix}.api.mailchimp.com/3.0/reports/${campaign.id}`,
              { headers }
            );
            if (reportResponse.ok) {
              const report = await reportResponse.json();
              return { ...campaign, report };
            }
          } catch (e) {
            console.error(`Error fetching report for campaign ${campaign.id}:`, e);
          }
        }
        return campaign;
      })
    );

    const result = {
      lists: lists.lists || [],
      campaigns: campaignsWithReports || [],
      totalSubscribers: (lists.lists || []).reduce(
        (sum: number, list: any) => sum + (list.stats?.member_count || 0),
        0
      ),
      totalCampaigns: campaigns.total_items || 0,
      avgOpenRate: lists.lists?.[0]?.stats?.open_rate || 0,
      avgClickRate: lists.lists?.[0]?.stats?.click_rate || 0,
    };

    console.log("✅ Mailchimp data fetched successfully:", {
      listCount: result.lists.length,
      campaignCount: result.campaigns.length,
      totalSubscribers: result.totalSubscribers,
    });

    return result;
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

// Refresh QuickBooks access token using refresh token
async function refreshQuickBooksToken(integration: IntegrationConnection): Promise<{ accessToken: string; refreshToken: string; expiresAt: Date } | null> {
  if (!integration.refreshToken) {
    console.error('No refresh token available for QuickBooks');
    return null;
  }

  const clientId = process.env.QUICKBOOKS_CLIENT_ID;
  const clientSecret = process.env.QUICKBOOKS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error('QuickBooks client credentials not configured');
    return null;
  }

  try {
    console.log('🔄 Refreshing QuickBooks access token...');
    
    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    
    const tokenResponse = await fetch('https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${basicAuth}`,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: integration.refreshToken,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('QuickBooks token refresh failed:', tokenResponse.status, errorText);
      return null;
    }

    const tokens = await tokenResponse.json();
    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);
    
    console.log('✅ QuickBooks token refreshed successfully');
    
    // Update tokens in database
    if (tokenUpdateCallback) {
      await tokenUpdateCallback(integration.id, tokens.access_token, tokens.refresh_token, expiresAt);
    }

    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt,
    };
  } catch (error) {
    console.error('Error refreshing QuickBooks token:', error);
    return null;
  }
}

export async function fetchQuickBooksData(
  integration: IntegrationConnection,
  realmId: string
) {
  if (!integration.accessToken) {
    throw new Error("QuickBooks access token not available");
  }

  let accessToken = integration.accessToken;
  
  // Check if token is expired or about to expire (within 5 minutes)
  const now = new Date();
  const expiresAt = integration.expiresAt ? new Date(integration.expiresAt) : null;
  const isExpired = expiresAt && now >= expiresAt;
  const isAboutToExpire = expiresAt && (expiresAt.getTime() - now.getTime() < 5 * 60 * 1000);
  
  if (isExpired || isAboutToExpire) {
    console.log('🔄 QuickBooks token expired or expiring soon, refreshing...');
    const newTokens = await refreshQuickBooksToken(integration);
    if (newTokens) {
      accessToken = newTokens.accessToken;
    } else {
      throw new Error("Failed to refresh QuickBooks token. Please reconnect QuickBooks.");
    }
  }

  // Get realmId from tenantId if not provided
  const companyId = realmId || integration.tenantId;
  if (!companyId) {
    throw new Error("QuickBooks company ID (realmId) not available. Please reconnect QuickBooks.");
  }

  try {
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    };

    // Use v3 API and production endpoint
    const baseUrl = "https://quickbooks.api.intuit.com/v3/company";

    // Fetch invoices
    const invoicesResponse = await fetch(
      `${baseUrl}/${companyId}/query?query=SELECT * FROM Invoice MAXRESULTS 100`,
      { headers }
    );
    const invoices = await invoicesResponse.json();

    // Fetch customers
    const customersResponse = await fetch(
      `${baseUrl}/${companyId}/query?query=SELECT * FROM Customer MAXRESULTS 100`,
      { headers }
    );
    const customers = await customersResponse.json();

    // Fetch profit and loss report
    const profitLossResponse = await fetch(
      `${baseUrl}/${companyId}/reports/ProfitAndLoss?date_macro=This Month`,
      { headers }
    );
    const profitLoss = await profitLossResponse.json();

    return {
      invoices: invoices.QueryResponse?.Invoice || [],
      customers: customers.QueryResponse?.Customer || [],
      profitLoss: profitLoss.Report || null,
      totalInvoiced: (invoices.QueryResponse?.Invoice || []).reduce(
        (sum: number, inv: any) => sum + (inv.TotalAmt || 0),
        0
      ),
    };
  } catch (error) {
    console.error("Error fetching QuickBooks data:", error);
    throw error;
  }
}

export async function fetchGoCardlessData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("GoCardless access token not available");
  }

  try {
    const headers = {
      Authorization: `Bearer ${integration.accessToken}`,
      "GoCardless-Version": "2015-07-06",
      "Content-Type": "application/json",
    };

    // Fetch mandates (customer authorizations for direct debit)
    const mandatesResponse = await fetch(
      "https://api.gocardless.com/mandates?limit=100",
      { headers }
    );
    if (!mandatesResponse.ok) {
      const errorText = await mandatesResponse.text();
      console.error("GoCardless mandates fetch failed:", mandatesResponse.status, errorText);
      throw new Error(`Failed to fetch GoCardless mandates: ${mandatesResponse.status}`);
    }
    const mandates = await mandatesResponse.json();

    // Fetch payments
    const paymentsResponse = await fetch(
      "https://api.gocardless.com/payments?limit=100",
      { headers }
    );
    if (!paymentsResponse.ok) {
      const errorText = await paymentsResponse.text();
      console.error("GoCardless payments fetch failed:", paymentsResponse.status, errorText);
      throw new Error(`Failed to fetch GoCardless payments: ${paymentsResponse.status}`);
    }
    const payments = await paymentsResponse.json();

    // Fetch subscriptions (recurring payments)
    const subscriptionsResponse = await fetch(
      "https://api.gocardless.com/subscriptions?limit=100",
      { headers }
    );
    if (!subscriptionsResponse.ok) {
      const errorText = await subscriptionsResponse.text();
      console.error("GoCardless subscriptions fetch failed:", subscriptionsResponse.status, errorText);
      throw new Error(`Failed to fetch GoCardless subscriptions: ${subscriptionsResponse.status}`);
    }
    const subscriptions = await subscriptionsResponse.json();

    // Fetch customers
    const customersResponse = await fetch(
      "https://api.gocardless.com/customers?limit=100",
      { headers }
    );
    if (!customersResponse.ok) {
      const errorText = await customersResponse.text();
      console.error("GoCardless customers fetch failed:", customersResponse.status, errorText);
      throw new Error(`Failed to fetch GoCardless customers: ${customersResponse.status}`);
    }
    const customers = await customersResponse.json();

    // Calculate total collected from successful payments
    const paymentsList = payments.payments || [];
    const totalCollected = paymentsList.reduce(
      (sum: number, payment: any) =>
        payment.status === "confirmed" || payment.status === "paid_out"
          ? sum + (parseInt(payment.amount, 10) / 100)
          : sum,
      0
    );

    const mandatesList = mandates.mandates || [];
    const subscriptionsList = subscriptions.subscriptions || [];
    const customersList = customers.customers || [];

    return {
      mandates: mandatesList,
      payments: paymentsList,
      subscriptions: subscriptionsList,
      customers: customersList,
      totalCollected,
      activeMandates: mandatesList.filter(
        (m: any) => m.status === "active"
      ).length,
      activeSubscriptions: subscriptionsList.filter(
        (s: any) => s.status === "active"
      ).length,
      totalCustomers: customersList.length,
      totalPayments: paymentsList.length,
    };
  } catch (error) {
    console.error("Error fetching GoCardless data:", error);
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

// Refresh FreeAgent access token using refresh token
async function refreshFreeAgentToken(integration: IntegrationConnection): Promise<{ accessToken: string; refreshToken: string; expiresAt: Date } | null> {
  if (!integration.refreshToken) {
    console.error('No refresh token available for FreeAgent');
    return null;
  }

  const clientId = process.env.FREEAGENT_CLIENT_ID;
  const clientSecret = process.env.FREEAGENT_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error('FreeAgent client credentials not configured');
    return null;
  }

  try {
    console.log('🔄 Refreshing FreeAgent access token...');
    
    const tokenResponse = await fetch('https://api.freeagent.com/v2/token_endpoint', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: integration.refreshToken,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('FreeAgent token refresh failed:', tokenResponse.status, errorText);
      return null;
    }

    const tokens = await tokenResponse.json();
    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);
    
    console.log('✅ FreeAgent token refreshed successfully');
    
    // Update tokens in database
    if (tokenUpdateCallback) {
      await tokenUpdateCallback(integration.id, tokens.access_token, tokens.refresh_token, expiresAt);
    }

    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt,
    };
  } catch (error) {
    console.error('Error refreshing FreeAgent token:', error);
    return null;
  }
}

export async function fetchFreeAgentData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("FreeAgent access token not available");
  }

  let accessToken = integration.accessToken;
  
  // Check if token is expired or about to expire (within 5 minutes)
  const now = new Date();
  const expiresAt = integration.expiresAt ? new Date(integration.expiresAt) : null;
  const fiveMinutes = 5 * 60 * 1000;
  
  if (expiresAt && (now.getTime() > expiresAt.getTime() - fiveMinutes)) {
    console.log('FreeAgent token expired or expiring soon, refreshing...');
    const newTokens = await refreshFreeAgentToken(integration);
    if (newTokens) {
      accessToken = newTokens.accessToken;
    } else {
      throw new Error('Failed to refresh FreeAgent token');
    }
  }

  try {
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch invoices
    const invoicesResponse = await fetch(
      "https://api.freeagent.com/v2/invoices",
      { headers }
    );
    if (!invoicesResponse.ok) {
      const errorText = await invoicesResponse.text();
      console.error("FreeAgent invoices fetch failed:", invoicesResponse.status, errorText);
      throw new Error(`Failed to fetch FreeAgent invoices: ${invoicesResponse.status}`);
    }
    const invoices = await invoicesResponse.json();

    // Fetch contacts
    const contactsResponse = await fetch(
      "https://api.freeagent.com/v2/contacts",
      { headers }
    );
    if (!contactsResponse.ok) {
      const errorText = await contactsResponse.text();
      console.error("FreeAgent contacts fetch failed:", contactsResponse.status, errorText);
      throw new Error(`Failed to fetch FreeAgent contacts: ${contactsResponse.status}`);
    }
    const contacts = await contactsResponse.json();

    // Fetch bills
    const billsResponse = await fetch(
      "https://api.freeagent.com/v2/bills",
      { headers }
    );
    if (!billsResponse.ok) {
      const errorText = await billsResponse.text();
      console.error("FreeAgent bills fetch failed:", billsResponse.status, errorText);
      throw new Error(`Failed to fetch FreeAgent bills: ${billsResponse.status}`);
    }
    const bills = await billsResponse.json();

    // Fetch expenses
    const expensesResponse = await fetch(
      "https://api.freeagent.com/v2/expenses",
      { headers }
    );
    if (!expensesResponse.ok) {
      const errorText = await expensesResponse.text();
      console.error("FreeAgent expenses fetch failed:", expensesResponse.status, errorText);
      throw new Error(`Failed to fetch FreeAgent expenses: ${expensesResponse.status}`);
    }
    const expenses = await expensesResponse.json();

    // Fetch bank accounts
    const bankAccountsResponse = await fetch(
      "https://api.freeagent.com/v2/bank_accounts",
      { headers }
    );
    if (!bankAccountsResponse.ok) {
      const errorText = await bankAccountsResponse.text();
      console.error("FreeAgent bank accounts fetch failed:", bankAccountsResponse.status, errorText);
      throw new Error(`Failed to fetch FreeAgent bank accounts: ${bankAccountsResponse.status}`);
    }
    const bankAccounts = await bankAccountsResponse.json();

    // Fetch projects
    const projectsResponse = await fetch(
      "https://api.freeagent.com/v2/projects",
      { headers }
    );
    if (!projectsResponse.ok) {
      const errorText = await projectsResponse.text();
      console.error("FreeAgent projects fetch failed:", projectsResponse.status, errorText);
      throw new Error(`Failed to fetch FreeAgent projects: ${projectsResponse.status}`);
    }
    const projects = await projectsResponse.json();

    const invoicesList = invoices.invoices || [];
    const contactsList = contacts.contacts || [];
    const billsList = bills.bills || [];
    const expensesList = expenses.expenses || [];
    const bankAccountsList = bankAccounts.bank_accounts || [];
    const projectsList = projects.projects || [];

    // Calculate totals
    const totalInvoiced = invoicesList.reduce(
      (sum: number, inv: any) => sum + (parseFloat(inv.total_value) || 0),
      0
    );
    const totalOutstanding = invoicesList
      .filter((inv: any) => inv.status === "Open" || inv.status === "Overdue")
      .reduce((sum: number, inv: any) => sum + (parseFloat(inv.due_value) || 0), 0);

    return {
      invoices: invoicesList,
      contacts: contactsList,
      bills: billsList,
      expenses: expensesList,
      bankAccounts: bankAccountsList,
      projects: projectsList,
      totalInvoiced,
      totalOutstanding,
      invoiceCount: invoicesList.length,
      contactCount: contactsList.length,
      expenseCount: expensesList.length,
      projectCount: projectsList.length,
    };
  } catch (error) {
    console.error("Error fetching FreeAgent data:", error);
    throw error;
  }
}

// Refresh Pipedrive access token using refresh token
async function refreshPipedriveToken(integration: IntegrationConnection): Promise<{ accessToken: string; refreshToken: string; expiresAt: Date } | null> {
  if (!integration.refreshToken) {
    console.error('No refresh token available for Pipedrive');
    return null;
  }

  const clientId = process.env.PIPEDRIVE_CLIENT_ID;
  const clientSecret = process.env.PIPEDRIVE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error('Pipedrive client credentials not configured');
    return null;
  }

  try {
    console.log('🔄 Refreshing Pipedrive access token...');
    
    const tokenResponse = await fetch('https://oauth.pipedrive.com/oauth/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: integration.refreshToken,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('Pipedrive token refresh failed:', tokenResponse.status, errorText);
      return null;
    }

    const tokens = await tokenResponse.json();
    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);
    
    console.log('✅ Pipedrive token refreshed successfully');
    
    if (tokenUpdateCallback) {
      await tokenUpdateCallback(integration.id, tokens.access_token, tokens.refresh_token, expiresAt);
    }

    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt,
    };
  } catch (error) {
    console.error('Error refreshing Pipedrive token:', error);
    return null;
  }
}

export async function fetchPipedriveData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("Pipedrive access token not available");
  }

  let accessToken = integration.accessToken;
  
  const now = new Date();
  const expiresAt = integration.expiresAt ? new Date(integration.expiresAt) : null;
  const fiveMinutes = 5 * 60 * 1000;
  
  if (expiresAt && (now.getTime() > expiresAt.getTime() - fiveMinutes)) {
    console.log('Pipedrive token expired or expiring soon, refreshing...');
    const newTokens = await refreshPipedriveToken(integration);
    if (newTokens) {
      accessToken = newTokens.accessToken;
    } else {
      throw new Error('Failed to refresh Pipedrive token');
    }
  }

  try {
    const baseUrl = "https://api.pipedrive.com/v1";
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch deals
    const dealsResponse = await fetch(`${baseUrl}/deals?limit=100`, { headers });
    if (!dealsResponse.ok) {
      const errorText = await dealsResponse.text();
      console.error("Pipedrive deals fetch failed:", dealsResponse.status, errorText);
      throw new Error(`Failed to fetch Pipedrive deals: ${dealsResponse.status}`);
    }
    const deals = await dealsResponse.json();

    // Fetch persons (contacts)
    const personsResponse = await fetch(`${baseUrl}/persons?limit=100`, { headers });
    if (!personsResponse.ok) {
      const errorText = await personsResponse.text();
      console.error("Pipedrive persons fetch failed:", personsResponse.status, errorText);
      throw new Error(`Failed to fetch Pipedrive persons: ${personsResponse.status}`);
    }
    const persons = await personsResponse.json();

    // Fetch organizations
    const orgsResponse = await fetch(`${baseUrl}/organizations?limit=100`, { headers });
    if (!orgsResponse.ok) {
      const errorText = await orgsResponse.text();
      console.error("Pipedrive organizations fetch failed:", orgsResponse.status, errorText);
      throw new Error(`Failed to fetch Pipedrive organizations: ${orgsResponse.status}`);
    }
    const organizations = await orgsResponse.json();

    // Fetch activities
    const activitiesResponse = await fetch(`${baseUrl}/activities?limit=100`, { headers });
    if (!activitiesResponse.ok) {
      const errorText = await activitiesResponse.text();
      console.error("Pipedrive activities fetch failed:", activitiesResponse.status, errorText);
      throw new Error(`Failed to fetch Pipedrive activities: ${activitiesResponse.status}`);
    }
    const activities = await activitiesResponse.json();

    // Fetch leads
    const leadsResponse = await fetch(`${baseUrl}/leads?limit=100`, { headers });
    if (!leadsResponse.ok) {
      const errorText = await leadsResponse.text();
      console.error("Pipedrive leads fetch failed:", leadsResponse.status, errorText);
      throw new Error(`Failed to fetch Pipedrive leads: ${leadsResponse.status}`);
    }
    const leads = await leadsResponse.json();

    const dealsList = deals.data || [];
    const personsList = persons.data || [];
    const orgsList = organizations.data || [];
    const activitiesList = activities.data || [];
    const leadsList = leads.data || [];

    // Calculate pipeline value
    const totalPipelineValue = dealsList.reduce(
      (sum: number, deal: any) => sum + (deal.value || 0),
      0
    );
    const openDeals = dealsList.filter((d: any) => d.status === "open");
    const wonDeals = dealsList.filter((d: any) => d.status === "won");

    return {
      deals: dealsList,
      persons: personsList,
      organizations: orgsList,
      activities: activitiesList,
      leads: leadsList,
      totalPipelineValue,
      openDealsCount: openDeals.length,
      wonDealsCount: wonDeals.length,
      contactCount: personsList.length,
      organizationCount: orgsList.length,
      leadCount: leadsList.length,
    };
  } catch (error) {
    console.error("Error fetching Pipedrive data:", error);
    throw error;
  }
}

export async function fetchTrelloData(integration: IntegrationConnection) {
  if (!integration.accessToken) {
    throw new Error("Trello access token not available");
  }

  console.log("📋 Fetching Trello data...");

  try {
    const apiKey = process.env.TRELLO_API_KEY;
    const token = integration.accessToken;

    if (!apiKey) {
      throw new Error("Trello API key not configured");
    }

    const baseUrl = "https://api.trello.com/1";
    const authParams = `key=${apiKey}&token=${token}`;

    // Fetch member info (current user)
    const memberResponse = await fetch(`${baseUrl}/members/me?${authParams}`);
    if (!memberResponse.ok) {
      const errorText = await memberResponse.text();
      console.error("Trello member fetch failed:", memberResponse.status, errorText);
      throw new Error(`Failed to fetch Trello member: ${memberResponse.status}`);
    }
    const member = await memberResponse.json();

    // Fetch boards
    const boardsResponse = await fetch(
      `${baseUrl}/members/me/boards?${authParams}&filter=open&fields=name,desc,closed,url,dateLastActivity`
    );
    if (!boardsResponse.ok) {
      const errorText = await boardsResponse.text();
      console.error("Trello boards fetch failed:", boardsResponse.status, errorText);
      throw new Error(`Failed to fetch Trello boards: ${boardsResponse.status}`);
    }
    const boards = await boardsResponse.json();
    console.log(`✅ Trello boards: ${boards.length} found`);

    // Fetch cards from all boards (limit to first 5 boards for performance)
    const allCards: any[] = [];
    const allLists: any[] = [];
    
    for (const board of boards.slice(0, 5)) {
      try {
        // Fetch lists for this board
        const listsResponse = await fetch(
          `${baseUrl}/boards/${board.id}/lists?${authParams}&fields=name,closed,pos`
        );
        if (listsResponse.ok) {
          const lists = await listsResponse.json();
          allLists.push(...lists.map((l: any) => ({ ...l, boardId: board.id, boardName: board.name })));
        }

        // Fetch cards for this board
        const cardsResponse = await fetch(
          `${baseUrl}/boards/${board.id}/cards?${authParams}&fields=name,desc,due,dueComplete,closed,labels,idList,dateLastActivity&limit=50`
        );
        if (cardsResponse.ok) {
          const cards = await cardsResponse.json();
          allCards.push(...cards.map((c: any) => ({ ...c, boardId: board.id, boardName: board.name })));
        }
      } catch (e) {
        console.error(`Error fetching data for board ${board.id}:`, e);
      }
    }

    console.log(`✅ Trello cards: ${allCards.length} found`);
    console.log(`✅ Trello lists: ${allLists.length} found`);

    // Fetch recent actions (activity) for insight into what's happening
    const actionsResponse = await fetch(
      `${baseUrl}/members/me/actions?${authParams}&filter=all&limit=50`
    );
    let actions: any[] = [];
    if (actionsResponse.ok) {
      actions = await actionsResponse.json();
    }
    console.log(`✅ Trello actions: ${actions.length} found`);

    // Calculate metrics
    const openCards = allCards.filter(c => !c.closed);
    const overdueCards = openCards.filter(c => c.due && new Date(c.due) < new Date() && !c.dueComplete);
    const dueSoonCards = openCards.filter(c => {
      if (!c.due || c.dueComplete) return false;
      const dueDate = new Date(c.due);
      const now = new Date();
      const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      return dueDate >= now && dueDate <= weekFromNow;
    });

    return {
      member: {
        id: member.id,
        username: member.username,
        fullName: member.fullName,
      },
      boards,
      lists: allLists,
      cards: allCards,
      actions,
      totalBoards: boards.length,
      totalCards: allCards.length,
      openCards: openCards.length,
      overdueCards: overdueCards.length,
      dueSoonCards: dueSoonCards.length,
    };
  } catch (error) {
    console.error("Error fetching Trello data:", error);
    throw error;
  }
}

export async function fetchZendeskData(
  integration: IntegrationConnection,
  subdomain: string
) {
  if (!integration.accessToken) {
    throw new Error("Zendesk access token not available");
  }

  if (!subdomain) {
    // Use tenantId as subdomain fallback
    subdomain = integration.tenantId || "";
    if (!subdomain) {
      throw new Error("Zendesk subdomain not available");
    }
  }

  console.log(`🎫 Fetching Zendesk data for subdomain: ${subdomain}...`);

  try {
    const baseUrl = `https://${subdomain}.zendesk.com/api/v2`;
    const headers = {
      Authorization: `Bearer ${integration.accessToken}`,
      "Content-Type": "application/json",
    };

    // Fetch tickets
    const ticketsResponse = await fetch(`${baseUrl}/tickets.json?per_page=100`, { headers });
    let tickets: any[] = [];
    if (ticketsResponse.ok) {
      const data = await ticketsResponse.json();
      tickets = data.tickets || [];
      console.log(`✅ Zendesk tickets: ${tickets.length} found`);
    } else {
      console.error("Failed to fetch tickets:", ticketsResponse.status, await ticketsResponse.text());
    }

    // Fetch users (agents and end-users)
    const usersResponse = await fetch(`${baseUrl}/users.json?per_page=100`, { headers });
    let users: any[] = [];
    if (usersResponse.ok) {
      const data = await usersResponse.json();
      users = data.users || [];
      console.log(`✅ Zendesk users: ${users.length} found`);
    }

    // Fetch organizations
    const orgsResponse = await fetch(`${baseUrl}/organizations.json?per_page=100`, { headers });
    let organizations: any[] = [];
    if (orgsResponse.ok) {
      const data = await orgsResponse.json();
      organizations = data.organizations || [];
      console.log(`✅ Zendesk organizations: ${organizations.length} found`);
    }

    // Fetch ticket stats
    const statsResponse = await fetch(`${baseUrl}/ticket_metrics.json?per_page=100`, { headers });
    let ticketMetrics: any[] = [];
    if (statsResponse.ok) {
      const data = await statsResponse.json();
      ticketMetrics = data.ticket_metrics || [];
    }

    // Calculate metrics
    const openTickets = tickets.filter(t => t.status !== "solved" && t.status !== "closed");
    const pendingTickets = tickets.filter(t => t.status === "pending");
    const solvedTickets = tickets.filter(t => t.status === "solved" || t.status === "closed");
    const highPriorityTickets = tickets.filter(t => t.priority === "high" || t.priority === "urgent");
    
    // Calculate average response time from metrics
    let avgFirstReplyTime = 0;
    if (ticketMetrics.length > 0) {
      const replyTimes = ticketMetrics.filter(m => m.reply_time_in_minutes?.calendar).map(m => m.reply_time_in_minutes.calendar);
      if (replyTimes.length > 0) {
        avgFirstReplyTime = replyTimes.reduce((a: number, b: number) => a + b, 0) / replyTimes.length;
      }
    }

    // Group by status for insights
    const statusBreakdown = tickets.reduce((acc: Record<string, number>, ticket: any) => {
      acc[ticket.status] = (acc[ticket.status] || 0) + 1;
      return acc;
    }, {});

    return {
      tickets: tickets.slice(0, 50), // Limit to recent 50 for payload size
      users: users.slice(0, 50),
      organizations,
      totalTickets: tickets.length,
      openTickets: openTickets.length,
      pendingTickets: pendingTickets.length,
      solvedTickets: solvedTickets.length,
      highPriorityTickets: highPriorityTickets.length,
      avgFirstReplyTimeMinutes: Math.round(avgFirstReplyTime),
      statusBreakdown,
      agentCount: users.filter(u => u.role === "agent" || u.role === "admin").length,
      organizationCount: organizations.length,
    };
  } catch (error) {
    console.error("Error fetching Zendesk data:", error);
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
    case "ga4":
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
    case "gocardless":
      return fetchGoCardlessData(integration);
    case "freeagent":
      return fetchFreeAgentData(integration);
    case "pipedrive":
      return fetchPipedriveData(integration);
    case "trello":
      return fetchTrelloData(integration);
    case "zendesk":
      return fetchZendeskData(
        integration,
        additionalParams?.subdomain || ""
      );
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
