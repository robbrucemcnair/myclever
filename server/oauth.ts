import { randomBytes } from "crypto";
import OAuth from "oauth-1.0a";
import CryptoJS from "crypto-js";

// Trello OAuth 1.0a configuration
const TRELLO_API_KEY = process.env.TRELLO_API_KEY || "";
const TRELLO_API_SECRET = process.env.TRELLO_API_SECRET || "";

// OAuth 1.0a instance for Trello
const trelloOAuth = new OAuth({
  consumer: {
    key: TRELLO_API_KEY,
    secret: TRELLO_API_SECRET,
  },
  signature_method: "HMAC-SHA1",
  hash_function(base_string, key) {
    return CryptoJS.HmacSHA1(base_string, key).toString(CryptoJS.enc.Base64);
  },
});

// Store for Trello request tokens (temporary, during OAuth flow)
const trelloRequestTokens = new Map<string, { token: string; tokenSecret: string; workspaceId: number; expiresAt: number }>();

// Clean up expired Trello request tokens
setInterval(() => {
  const now = Date.now();
  const entriesToDelete = Array.from(trelloRequestTokens.entries()).filter(([, value]) => value.expiresAt < now);
  entriesToDelete.forEach(([key]) => trelloRequestTokens.delete(key));
}, 60000);

// Trello OAuth 1.0a: Get request token
export async function getTrelloRequestToken(
  workspaceId: number,
  callbackUrl: string
): Promise<{ authUrl: string; token: string } | null> {
  if (!TRELLO_API_KEY || !TRELLO_API_SECRET) {
    console.error("Trello API credentials not configured");
    return null;
  }

  try {
    const requestData = {
      url: "https://trello.com/1/OAuthGetRequestToken",
      method: "POST",
      data: {
        oauth_callback: callbackUrl,
      },
    };

    const authHeader = trelloOAuth.toHeader(trelloOAuth.authorize(requestData));

    const response = await fetch(requestData.url, {
      method: "POST",
      headers: {
        ...authHeader,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: `oauth_callback=${encodeURIComponent(callbackUrl)}`,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Trello request token failed:", response.status, errorText);
      return null;
    }

    const responseText = await response.text();
    const tokenData = new URLSearchParams(responseText);
    const oauthToken = tokenData.get("oauth_token");
    const oauthTokenSecret = tokenData.get("oauth_token_secret");

    if (!oauthToken || !oauthTokenSecret) {
      console.error("Trello request token response missing tokens:", responseText);
      return null;
    }

    // Store request token for later verification
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
    trelloRequestTokens.set(oauthToken, {
      token: oauthToken,
      tokenSecret: oauthTokenSecret,
      workspaceId,
      expiresAt,
    });

    // Build authorization URL with app name and permissions
    const authParams = new URLSearchParams({
      oauth_token: oauthToken,
      name: "myclever AI",
      scope: "read",
      expiration: "never",
      return_url: callbackUrl,
    });

    const authUrl = `https://trello.com/1/OAuthAuthorizeToken?${authParams.toString()}`;

    return { authUrl, token: oauthToken };
  } catch (error) {
    console.error("Error getting Trello request token:", error);
    return null;
  }
}

// Trello OAuth 1.0a: Exchange request token for access token
export async function exchangeTrelloToken(
  oauthToken: string,
  oauthVerifier: string
): Promise<{ accessToken: string; tokenSecret: string; workspaceId: number } | null> {
  const requestTokenData = trelloRequestTokens.get(oauthToken);
  
  if (!requestTokenData) {
    console.error("Trello request token not found or expired");
    return null;
  }

  // Check if expired
  if (requestTokenData.expiresAt < Date.now()) {
    trelloRequestTokens.delete(oauthToken);
    console.error("Trello request token expired");
    return null;
  }

  try {
    const requestData = {
      url: "https://trello.com/1/OAuthGetAccessToken",
      method: "POST",
    };

    const token = {
      key: oauthToken,
      secret: requestTokenData.tokenSecret,
    };

    const authHeader = trelloOAuth.toHeader(
      trelloOAuth.authorize(requestData, token)
    );

    const params = new URLSearchParams({
      oauth_verifier: oauthVerifier,
    });

    const response = await fetch(`${requestData.url}?${params.toString()}`, {
      method: "POST",
      headers: {
        ...authHeader,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Trello access token exchange failed:", response.status, errorText);
      return null;
    }

    const responseText = await response.text();
    const tokenData = new URLSearchParams(responseText);
    const accessToken = tokenData.get("oauth_token");
    const accessTokenSecret = tokenData.get("oauth_token_secret");

    if (!accessToken || !accessTokenSecret) {
      console.error("Trello access token response missing tokens:", responseText);
      return null;
    }

    // Clean up request token
    trelloRequestTokens.delete(oauthToken);

    return {
      accessToken,
      tokenSecret: accessTokenSecret,
      workspaceId: requestTokenData.workspaceId,
    };
  } catch (error) {
    console.error("Error exchanging Trello token:", error);
    return null;
  }
}

// Check if Trello is configured
export function isTrelloConfigured(): boolean {
  return !!(TRELLO_API_KEY && TRELLO_API_SECRET);
}

// OAuth provider configurations
const OAUTH_PROVIDERS: Record<
  string,
  {
    name: string;
    clientId: string;
    clientSecret: string;
    authUrl: string;
    tokenUrl: string;
    scopes: string[];
  }
> = {
  xero: {
    name: "Xero",
    clientId: process.env.XERO_CLIENT_ID || "",
    clientSecret: process.env.XERO_CLIENT_SECRET || "",
    authUrl: "https://login.xero.com/identity/connect/authorize",
    tokenUrl: "https://identity.xero.com/connect/token",
    scopes: [
      "openid",
      "profile",
      "email",
      "offline_access",
      "accounting.transactions.read",
      "accounting.settings.read",
      "accounting.contacts.read",
      "accounting.reports.read",
    ],
  },
  shopify: {
    name: "Shopify",
    clientId: process.env.SHOPIFY_CLIENT_ID || "",
    clientSecret: process.env.SHOPIFY_CLIENT_SECRET || "",
    authUrl: "https://{{shop}}/admin/oauth/authorize",
    tokenUrl: "https://{{shop}}/admin/oauth/access_token",
    scopes: [
      "read_products",
      "read_orders",
      "read_customers",
      "read_analytics",
      "read_reports",
    ],
  },
  hubspot: {
    name: "HubSpot",
    clientId: process.env.HUBSPOT_CLIENT_ID || "",
    clientSecret: process.env.HUBSPOT_CLIENT_SECRET || "",
    authUrl: "https://app-eu1.hubspot.com/oauth/authorize",
    tokenUrl: "https://api.hubapi.com/oauth/v1/token",
    scopes: [
      "oauth",
      "crm.objects.contacts.read",
      "crm.objects.companies.read",
      "crm.objects.deals.read",
    ],
  },
  mailchimp: {
    name: "Mailchimp",
    clientId: process.env.MAILCHIMP_CLIENT_ID || "",
    clientSecret: process.env.MAILCHIMP_CLIENT_SECRET || "",
    authUrl: "https://login.mailchimp.com/oauth2/authorize",
    tokenUrl: "https://login.mailchimp.com/oauth2/token",
    scopes: ["email", "manage:campaigns", "manage:lists"],
  },
  stripe: {
    name: "Stripe",
    clientId: process.env.STRIPE_CLIENT_ID || "",
    clientSecret: process.env.STRIPE_SECRET_KEY || "",
    authUrl: "https://connect.stripe.com/oauth/authorize",
    tokenUrl: "https://connect.stripe.com/oauth/token",
    scopes: ["read_only"],
  },
  quickbooks: {
    name: "QuickBooks",
    clientId: process.env.QUICKBOOKS_CLIENT_ID || "",
    clientSecret: process.env.QUICKBOOKS_CLIENT_SECRET || "",
    authUrl: "https://appcenter.intuit.com/connect/oauth2",
    tokenUrl: "https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer",
    scopes: ["com.intuit.quickbooks.accounting"],
  },
  sage: {
    name: "Sage",
    clientId: process.env.SAGE_CLIENT_ID || "",
    clientSecret: process.env.SAGE_CLIENT_SECRET || "",
    authUrl: "https://www.sageone.com/oauth2/auth",
    tokenUrl: "https://api.columbus.sage.com/oauth/token",
    scopes: ["full_access"],
  },
  ga4: {
    name: "Google Analytics",
    clientId: process.env.GOOGLE_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: [
      "https://www.googleapis.com/auth/analytics.readonly",
    ],
  },
  "google-ads": {
    name: "Google Ads",
    clientId: process.env.GOOGLE_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: [
      "https://www.googleapis.com/auth/adwords",
    ],
  },
  gocardless: {
    name: "GoCardless",
    clientId: process.env.GOCARDLESS_CLIENT_ID || "",
    clientSecret: process.env.GOCARDLESS_CLIENT_SECRET || "",
    authUrl: "https://connect.gocardless.com/oauth/authorize",
    tokenUrl: "https://connect.gocardless.com/oauth/access_token",
    scopes: ["read_only"],
  },
  freeagent: {
    name: "FreeAgent",
    clientId: process.env.FREEAGENT_CLIENT_ID || "",
    clientSecret: process.env.FREEAGENT_CLIENT_SECRET || "",
    authUrl: "https://api.freeagent.com/v2/approve_app",
    tokenUrl: "https://api.freeagent.com/v2/token_endpoint",
    scopes: [],
  },
  pipedrive: {
    name: "Pipedrive",
    clientId: process.env.PIPEDRIVE_CLIENT_ID || "",
    clientSecret: process.env.PIPEDRIVE_CLIENT_SECRET || "",
    authUrl: "https://oauth.pipedrive.com/oauth/authorize",
    tokenUrl: "https://oauth.pipedrive.com/oauth/token",
    scopes: [],
  },
  zendesk: {
    name: "Zendesk",
    clientId: process.env.ZENDESK_CLIENT_ID || "",
    clientSecret: process.env.ZENDESK_CLIENT_SECRET || "",
    authUrl: "https://{{subdomain}}.zendesk.com/oauth/authorizations/new",
    tokenUrl: "https://{{subdomain}}.zendesk.com/oauth/tokens",
    scopes: ["read", "write"],
  },
};

// Store for OAuth state (in production, use database/redis)
const oauthStates = new Map<string, { provider: string; workspaceId: number; expiresAt: number; shop?: string; subdomain?: string }>();

// Clean up expired states
setInterval(() => {
  const now = Date.now();
  const entriesToDelete = Array.from(oauthStates.entries()).filter(([, value]) => value.expiresAt < now);
  entriesToDelete.forEach(([key]) => oauthStates.delete(key));
}, 60000); // Clean up every minute

export function generateOAuthAuthorizationUrl(
  provider: string,
  workspaceId: number,
  redirectUri: string,
  shop?: string,
  subdomain?: string
): string | null {
  const providerConfig = OAUTH_PROVIDERS[provider];

  if (!providerConfig || !providerConfig.clientId) {
    return null;
  }

  // For Shopify, shop is required
  if (provider === 'shopify' && !shop) {
    return null;
  }

  // For Zendesk, subdomain is required
  if (provider === 'zendesk' && !subdomain) {
    return null;
  }

  // Generate state token for CSRF protection
  const state = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  oauthStates.set(state, {
    provider,
    workspaceId,
    expiresAt,
    ...(shop ? { shop } : {}),
    ...(subdomain ? { subdomain } : {}),
  });

  const params = new URLSearchParams({
    client_id: providerConfig.clientId,
    scope: providerConfig.scopes.join(","), // Shopify uses comma-separated scopes
    redirect_uri: redirectUri,
    state,
  });

  // For Google OAuth, add extra parameters to force consent and get refresh token
  if (provider === 'ga4' || provider === 'googleAnalytics' || provider === 'google-ads') {
    params.set('response_type', 'code');
    params.set('scope', providerConfig.scopes.join(" ")); // Google uses space-separated
    params.set('access_type', 'offline');
    params.set('prompt', 'consent select_account');
  }

  // For Stripe Connect OAuth
  if (provider === 'stripe') {
    params.set('response_type', 'code');
  }

  // For QuickBooks OAuth
  if (provider === 'quickbooks') {
    params.set('response_type', 'code');
    params.set('scope', providerConfig.scopes.join(" ")); // QuickBooks uses space-separated
  }

  // For GoCardless OAuth
  if (provider === 'gocardless') {
    params.set('response_type', 'code');
    params.set('scope', providerConfig.scopes.join(" ")); // GoCardless uses space-separated
  }

  // For Zendesk OAuth
  if (provider === 'zendesk') {
    params.set('response_type', 'code');
    params.set('scope', providerConfig.scopes.join(" ")); // Zendesk uses space-separated
  }

  // Build auth URL - replace {{shop}} placeholder for Shopify, {{subdomain}} for Zendesk
  let authUrl = providerConfig.authUrl;
  if (provider === 'shopify' && shop) {
    authUrl = authUrl.replace('{{shop}}', `${shop}.myshopify.com`);
  }
  if (provider === 'zendesk' && subdomain) {
    authUrl = authUrl.replace('{{subdomain}}', subdomain);
  }

  return `${authUrl}?${params.toString()}`;
}

export async function exchangeCodeForTokens(
  provider: string,
  code: string,
  redirectUri: string,
  shop?: string,
  subdomain?: string
): Promise<{ accessToken: string; refreshToken?: string; expiresAt?: Date; metadata?: Record<string, any> } | null> {
  const providerConfig = OAUTH_PROVIDERS[provider];

  if (!providerConfig || !providerConfig.clientSecret) {
    return null;
  }

  // For Shopify, shop is required
  if (provider === 'shopify' && !shop) {
    return null;
  }

  // For Zendesk, subdomain is required
  if (provider === 'zendesk' && !subdomain) {
    return null;
  }

  try {
    // Build token URL - replace {{shop}} placeholder for Shopify, {{subdomain}} for Zendesk
    let tokenUrl = providerConfig.tokenUrl;
    if (provider === 'shopify' && shop) {
      tokenUrl = tokenUrl.replace('{{shop}}', `${shop}.myshopify.com`);
    }
    if (provider === 'zendesk' && subdomain) {
      tokenUrl = tokenUrl.replace('{{subdomain}}', subdomain);
    }

    const params = new URLSearchParams({
      code,
      client_id: providerConfig.clientId,
      client_secret: providerConfig.clientSecret,
    });

    // Shopify doesn't use grant_type or redirect_uri in token request
    if (provider !== 'shopify') {
      params.set('grant_type', 'authorization_code');
      params.set('redirect_uri', redirectUri);
    }

    // QuickBooks uses Basic Auth header instead of client credentials in body
    const headers: Record<string, string> = {
      "Content-Type": "application/x-www-form-urlencoded",
    };

    if (provider === 'quickbooks' || provider === 'freeagent') {
      const basicAuth = Buffer.from(`${providerConfig.clientId}:${providerConfig.clientSecret}`).toString('base64');
      headers['Authorization'] = `Basic ${basicAuth}`;
      params.delete('client_id');
      params.delete('client_secret');
    }

    const response = await fetch(tokenUrl, {
      method: "POST",
      headers,
      body: params.toString(),
    });

    if (!response.ok) {
      console.error(
        `OAuth token exchange failed for ${provider}:`,
        await response.text()
      );
      return null;
    }

    const data = await response.json();

    let metadata: Record<string, any> | undefined;

    // For Mailchimp, fetch the metadata endpoint to get the datacenter
    if (provider === "mailchimp" && data.access_token) {
      try {
        const metadataResponse = await fetch("https://login.mailchimp.com/oauth2/metadata", {
          headers: {
            Authorization: `OAuth ${data.access_token}`,
          },
        });
        if (metadataResponse.ok) {
          const metadataData = await metadataResponse.json();
          console.log("Mailchimp metadata:", metadataData);
          metadata = {
            dc: metadataData.dc,
            accountId: metadataData.accountId,
            login: metadataData.login,
          };
        }
      } catch (metadataError) {
        console.error("Error fetching Mailchimp metadata:", metadataError);
      }
    }

    // For Stripe Connect, store the stripe_user_id
    if (provider === "stripe" && data.stripe_user_id) {
      console.log("Stripe Connect user ID:", data.stripe_user_id);
      metadata = {
        stripeUserId: data.stripe_user_id,
        stripePublishableKey: data.stripe_publishable_key,
        livemode: data.livemode,
      };
    }

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: data.expires_in
        ? new Date(Date.now() + data.expires_in * 1000)
        : undefined,
      metadata,
    };
  } catch (error) {
    console.error(`OAuth token exchange error for ${provider}:`, error);
    return null;
  }
}

export function validateOAuthState(state: string): { provider: string; workspaceId: number; shop?: string; subdomain?: string } | null {
  const stateData = oauthStates.get(state);

  if (!stateData) {
    return null;
  }

  // Check if state has expired
  if (stateData.expiresAt < Date.now()) {
    oauthStates.delete(state);
    return null;
  }

  // Clean up the state after validation
  oauthStates.delete(state);

  return {
    provider: stateData.provider,
    workspaceId: stateData.workspaceId,
    shop: stateData.shop,
    subdomain: stateData.subdomain,
  };
}

export function getAvailableProviders(): Array<{
  id: string;
  name: string;
  category: string;
}> {
  return [
    { id: "xero", name: "Xero", category: "accounting" },
    { id: "quickbooks", name: "QuickBooks", category: "accounting" },
    { id: "hubspot", name: "HubSpot", category: "crm" },
    { id: "mailchimp", name: "Mailchimp", category: "email_marketing" },
    { id: "googleAnalytics", name: "Google Analytics", category: "analytics" },
    { id: "google-ads", name: "Google Ads", category: "advertising" },
    { id: "stripe", name: "Stripe", category: "payments" },
    { id: "gocardless", name: "GoCardless", category: "payments" },
    { id: "freeagent", name: "FreeAgent", category: "accounting" },
    { id: "pipedrive", name: "Pipedrive", category: "crm" },
    { id: "trello", name: "Trello", category: "project_management" },
    { id: "zendesk", name: "Zendesk", category: "support" },
  ];
}

// Check if Zendesk is configured
export function isZendeskConfigured(): boolean {
  return !!(process.env.ZENDESK_CLIENT_ID && process.env.ZENDESK_CLIENT_SECRET);
}
