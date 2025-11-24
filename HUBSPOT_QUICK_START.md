# HubSpot OAuth Test Setup - Beginner Guide

This is the **easiest way** to test the full OAuth flow. HubSpot is free forever and takes 5 minutes.

## Step 1: Sign Up for HubSpot (2 minutes)

1. Go to: https://www.hubspot.com/free
2. Click "Get started free"
3. Fill in your email and password
4. Verify your email
5. You now have a free HubSpot account!

## Step 2: Get Your OAuth Credentials (3 minutes)

1. Go to: https://developers.hubspot.com/
2. Click "Sign in" and log in with your HubSpot account
3. In the top right, click your profile icon → "Developer Account"
4. On the left sidebar, click "Apps & Features"
5. Click "Create an app"
6. Give it a name: "Goal Pilot test"
7. Click "Create app"
8. You should now see your **Client ID** and **Client Secret** - these are what you need!

## Step 3: Set Up Redirect URL

1. Still in the HubSpot app, go to the "Auth" tab
2. Under "Redirect URL", add this: `http://localhost:5000/api/integrations/hubspot/oauth-callback`
3. Click "Save"

## Step 4: Get Your Credentials

You should now have:
- **Client ID** - looks like: `abc123def456`
- **Client Secret** - looks like: `xyz789uvw456`

Copy these exactly as they appear - they're case-sensitive!

## What Happens Next

1. You'll give these to Goal Pilot
2. Click "Connect HubSpot" in the app
3. You'll be asked to log into HubSpot (use the same account you just created)
4. You'll see "Goal Pilot test wants access to your data" - click "Allow"
5. You'll be redirected back to Goal Pilot
6. Your tokens are saved!
7. When you ask for analysis, Goal Pilot pulls your HubSpot data and feeds it to AI

## Troubleshooting

**"Invalid redirect URL"**
- Make sure you copied it exactly: `http://localhost:5000/api/integrations/hubspot/oauth-callback`

**"App not found"**
- Refresh the page, wait 30 seconds for HubSpot to register the app

**"Access denied"**
- Make sure you're using the same HubSpot account in both places

---

That's it! You're ready to test. Let me know when you have your Client ID and Client Secret.
