# How to Add Environment Variables in Replit

## Method 1: Using the Secrets Tab (Recommended - Easiest)

1. Look at the top right of Replit
2. Click the "Secrets" button (lock icon)
3. You'll see "Add new secret"
4. For the **Key**, enter: `HUBSPOT_CLIENT_ID`
5. For the **Value**, paste your Client ID (looks like: `abc123def456`)
6. Click "Add secret"
7. Repeat for `HUBSPOT_CLIENT_SECRET` with your Client Secret

That's it! The variables are now available to the app.

## Method 2: Using .env File (If Secrets Tab Not Available)

1. Create a new file called `.env` in the root of your project
2. Add these two lines:
```
HUBSPOT_CLIENT_ID=your_client_id_here
HUBSPOT_CLIENT_SECRET=your_client_secret_here
```
3. Replace the values with your actual credentials
4. Save the file
5. Restart the application

## What to Expect After Adding Credentials

1. The app will automatically restart
2. You'll see a message in the logs: "serving on port 5000"
3. Go to your app
4. Click "Connect Tools" (during onboarding or in Settings)
5. Click "Connect" next to HubSpot
6. You'll be redirected to HubSpot to log in

## If Something Goes Wrong

**Error: "OAuth not configured"**
- Your credentials weren't saved properly
- Go back to Secrets and check the values are exactly right
- Restart the app

**Error: "Invalid Client ID"**
- You copied the wrong value - double check in HubSpot
- Make sure there are no extra spaces

**Redirects to login but then error**
- Your redirect URL might not match - make sure it's exactly:
  `http://localhost:5000/api/integrations/hubspot/oauth-callback`

---

**Next:** Get your HubSpot credentials following HUBSPOT_QUICK_START.md, then come back here to add them!
