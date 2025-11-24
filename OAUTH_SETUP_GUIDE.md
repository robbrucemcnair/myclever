# OAuth Provider Setup Guide

This guide walks you through setting up OAuth credentials for each supported provider. These credentials allow users to authorize Goal Pilot to access their business data.

## Overview
Each provider requires you to:
1. Create/register an OAuth application in their developer dashboard
2. Get the Client ID and Client Secret
3. Set your callback URL
4. Store the credentials as environment variables

## Providers & Setup Instructions

### 1. Xero
**Steps:**
1. Go to https://developer.xero.com/
2. Sign up or log in
3. Go to "My Applications"
4. Create a new application
5. Set Redirect URI: `https://yourdomain.com/api/integrations/xero/oauth-callback`
6. Copy your Client ID and Client Secret

**Environment Variables:**
```
XERO_CLIENT_ID=your_client_id
XERO_CLIENT_SECRET=your_client_secret
```

---

### 2. Shopify
**Steps:**
1. Go to https://shopify.dev/
2. Create a new app in your partner dashboard
3. Set redirect URL: `https://yourdomain.com/api/integrations/shopify/oauth-callback`
4. Get API credentials (Access Token and API Key)

**Environment Variables:**
```
SHOPIFY_CLIENT_ID=your_api_key
SHOPIFY_CLIENT_SECRET=your_api_secret_key
```

---

### 3. HubSpot
**Steps:**
1. Go to https://developers.hubspot.com/
2. Create a private app in your account
3. Set redirect URL: `https://yourdomain.com/api/integrations/hubspot/oauth-callback`
4. Copy your Client ID and Client Secret

**Environment Variables:**
```
HUBSPOT_CLIENT_ID=your_client_id
HUBSPOT_CLIENT_SECRET=your_client_secret
```

---

### 4. Mailchimp
**Steps:**
1. Go to https://mailchimp.com/developer/
2. Create an OAuth app
3. Set redirect URL: `https://yourdomain.com/api/integrations/mailchimp/oauth-callback`
4. Get your Client ID and Client Secret

**Environment Variables:**
```
MAILCHIMP_CLIENT_ID=your_client_id
MAILCHIMP_CLIENT_SECRET=your_client_secret
```

---

### 5. Stripe
**Steps:**
1. Go to https://dashboard.stripe.com/
2. Go to Settings > API Keys
3. Create an OAuth app (in Integrations > OAuth)
4. Set redirect URL: `https://yourdomain.com/api/integrations/stripe/oauth-callback`
5. Get your Client ID and Client Secret

**Environment Variables:**
```
STRIPE_CLIENT_ID=your_client_id
STRIPE_CLIENT_SECRET=your_client_secret
```

---

### 6. QuickBooks
**Steps:**
1. Go to https://developer.intuit.com/
2. Create an app
3. Set redirect URL: `https://yourdomain.com/api/integrations/quickbooks/oauth-callback`
4. Get your Client ID and Client Secret (from Keys & OAuth)

**Environment Variables:**
```
QUICKBOOKS_CLIENT_ID=your_client_id
QUICKBOOKS_CLIENT_SECRET=your_client_secret
```

---

### 7. Sage
**Steps:**
1. Go to https://developer.sage.com/
2. Create a new application
3. Set redirect URL: `https://yourdomain.com/api/integrations/sage/oauth-callback`
4. Get your Client ID and Client Secret

**Environment Variables:**
```
SAGE_CLIENT_ID=your_client_id
SAGE_CLIENT_SECRET=your_client_secret
```

---

### 8. Google Analytics
**Steps:**
1. Go to https://console.cloud.google.com/
2. Create a new project
3. Enable Google Analytics API
4. Create OAuth 2.0 Client ID (type: Web application)
5. Set redirect URL: `https://yourdomain.com/api/integrations/googleAnalytics/oauth-callback`
6. Get your Client ID and Client Secret

**Environment Variables:**
```
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

---

## Setting Environment Variables in Replit

1. Go to your project's **Secrets** tab
2. Add each variable with its corresponding value
3. For development, you can use sandbox/test credentials from each provider

**Example:**
```
XERO_CLIENT_ID=your_value_here
XERO_CLIENT_SECRET=your_value_here
SHOPIFY_CLIENT_ID=your_value_here
SHOPIFY_CLIENT_SECRET=your_value_here
... (repeat for all providers)
```

---

## Testing OAuth Flow

Once credentials are set:

1. User clicks "Connect" button for a provider
2. Redirected to provider's login page
3. User logs in and authorizes access
4. Redirected back to Goal Pilot with authorization code
5. Backend exchanges code for access token
6. Token stored securely in database
7. Goal Pilot can now fetch user's real business data

---

## Troubleshooting

**"OAuth not configured" error:**
- Check that environment variables are set correctly
- Verify variable names match exactly (case-sensitive)

**"Invalid redirect URL":**
- Make sure callback URL in provider dashboard matches exactly:
  `https://yourdomain.com/api/integrations/{provider}/oauth-callback`

**"Authorization failed":**
- Check that Client ID and Secret are correct
- Verify your app is approved by the provider (if required)

**"Token exchange failed":**
- Ensure credentials are for the correct environment (sandbox vs production)
- Check provider's API status

---

## Production Deployment

When deploying to production:
1. Update all callback URLs to your production domain
2. Use production credentials instead of sandbox
3. Test the entire OAuth flow in production
4. Monitor token refresh and expiration
