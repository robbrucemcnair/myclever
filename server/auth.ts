// Referenced from javascript_auth_all_persistance blueprint
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Express } from "express";
import session from "express-session";
import rateLimit from "express-rate-limit";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";
import { Resend } from "resend";
import { authenticator } from "otplib";
import QRCode from "qrcode";

// Rate limiters for authentication endpoints
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: { error: "Too many attempts, please try again in 15 minutes" },
  standardHeaders: true,
  legacyHeaders: false,
});

const registerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 registrations per hour per IP
  message: { error: "Too many registration attempts, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

// Log Resend status on startup (without exposing key)
console.log("Resend API configured:", !!resend);

// Branded email template helper
function createBrandedEmail(title: string, content: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f5f5; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 500px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
              <!-- Header with Logo -->
              <tr>
                <td style="padding: 32px 40px 24px 40px; text-align: center; border-bottom: 1px solid #f0f0f0;">
                  <table role="presentation" cellspacing="0" cellpadding="0" style="margin: 0 auto;">
                    <tr>
                      <td style="width: 44px; height: 44px; background: linear-gradient(135deg, #E84C88 0%, #d63384 100%); border-radius: 10px; text-align: center; vertical-align: middle;">
                        <span style="color: #ffffff; font-size: 20px; font-weight: 700; line-height: 44px;">M</span>
                      </td>
                      <td style="padding-left: 10px;">
                        <span style="font-size: 20px; font-weight: 700; color: #1a1a1a; letter-spacing: -0.5px;">myclever AI</span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <!-- Content -->
              <tr>
                <td style="padding: 32px 40px;">
                  <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #1a1a1a; text-align: center;">${title}</h1>
                  ${content}
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="padding: 24px 40px; background-color: #fafafa; border-top: 1px solid #f0f0f0;">
                  <p style="margin: 0; font-size: 12px; color: #888888; text-align: center; line-height: 1.5;">
                    myclever AI - Your business, thinking as one.<br>
                    <a href="https://myclever.ai" style="color: #E84C88; text-decoration: none;">myclever.ai</a>
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

function createVerificationCodeContent(code: string, isWelcome: boolean): string {
  const greeting = isWelcome 
    ? `<p style="margin: 0 0 24px 0; font-size: 16px; color: #444444; text-align: center; line-height: 1.6;">Thanks for signing up! Enter this code to verify your email:</p>`
    : `<p style="margin: 0 0 24px 0; font-size: 16px; color: #444444; text-align: center; line-height: 1.6;">Here's your verification code:</p>`;
  
  return `
    ${greeting}
    <div style="background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%); border-radius: 12px; padding: 28px; text-align: center; margin-bottom: 24px; border: 1px solid #fbcfe8;">
      <span style="font-size: 36px; font-weight: 700; letter-spacing: 10px; color: #E84C88; font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;">${code}</span>
    </div>
    <p style="margin: 0 0 8px 0; font-size: 14px; color: #666666; text-align: center;">This code expires in <strong>10 minutes</strong>.</p>
    <p style="margin: 16px 0 0 0; font-size: 13px; color: #999999; text-align: center;">If you didn't request this, you can safely ignore this email.</p>
  `;
}

function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  try {
    const parts = stored.split(".");
    if (parts.length !== 2) {
      console.error("Invalid password format - expected 2 parts, got", parts.length);
      return false;
    }
    const [hashed, salt] = parts;
    const hashedBuf = Buffer.from(hashed, "hex");
    const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
    const result = timingSafeEqual(hashedBuf, suppliedBuf);
    return result;
  } catch (err) {
    console.error("Password comparison error:", err);
    return false;
  }
}

export function setupAuth(app: Express) {
  // Require SESSION_SECRET in production
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable is required in production");
  }
  
  const sessionSettings: session.SessionOptions = {
    secret: sessionSecret || "dev-secret-for-local-development-only",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax", // Allow cookie to be sent after cross-site redirects (like from Stripe)
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      { usernameField: "email", passwordField: "password" },
      async (email, password, done) => {
        try {
          const user = await storage.getUserByEmail(email);
          if (!user) {
            return done(null, false);
          }
          
          // Check if user has a password (might be Google-only user)
          if (!user.password) {
            return done(null, false);
          }
          
          // Password comparison
          if (!(await comparePasswords(password, user.password))) {
            return done(null, false);
          }
          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  // Google OAuth Strategy - only configure if credentials are provided
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  
  if (googleClientId && googleClientSecret) {
    // Use PUBLIC_APP_URL if set, otherwise derive from REPLIT_DEV_DOMAIN, fallback to production
    let baseUrl: string;
    if (process.env.PUBLIC_APP_URL) {
      baseUrl = process.env.PUBLIC_APP_URL;
    } else if (process.env.REPLIT_DEV_DOMAIN) {
      baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
    } else {
      baseUrl = "https://myclever.ai";
    }
    const callbackURL = `${baseUrl}/api/auth/google/callback`;
    console.log("📍 Google OAuth callback URL:", callbackURL);
    
    passport.use(
      new GoogleStrategy(
        {
          clientID: googleClientId,
          clientSecret: googleClientSecret,
          callbackURL: callbackURL,
          scope: ["profile", "email"],
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;
            if (!email) {
              return done(new Error("No email found in Google profile"));
            }

            // Check if user exists by Google ID
            let user = await storage.getUserByGoogleId(profile.id);
            
            if (!user) {
              // Check if user exists by email
              user = await storage.getUserByEmail(email);
              
              if (user) {
                // Link Google account to existing user
                await storage.linkGoogleAccount(user.id, profile.id, profile.photos?.[0]?.value);
                user = await storage.getUser(user.id);
              } else {
                // Create new user with Google account
                user = await storage.createUserWithGoogle({
                  name: profile.displayName || email.split("@")[0],
                  email: email,
                  googleId: profile.id,
                  profilePicture: profile.photos?.[0]?.value,
                });

                // Create default workspace for the user
                const workspace = await storage.createWorkspace({
                  name: `${user.name}'s Workspace`,
                  ownerId: user.id,
                  country: "uk", // Default to UK
                });

                // Add user as workspace member
                await storage.addWorkspaceMember({
                  workspaceId: workspace.id,
                  userId: user.id,
                  role: "owner",
                });
              }
            }

            return done(null, user);
          } catch (error) {
            return done(error as Error);
          }
        }
      )
    );
    console.log("✅ Google OAuth strategy configured");
  } else {
    console.log("⚠️ Google OAuth not configured - GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET required");
  }

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user || false);
    } catch (error) {
      done(error);
    }
  });

  app.post("/api/register", registerRateLimiter, async (req, res, next) => {
    try {
      const { name, email, password, country } = req.body;

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        // If user exists but not verified, allow resending code
        if (!existingUser.emailVerified) {
          const verificationCode = generateVerificationCode();
          const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
          
          await storage.setVerificationCode(existingUser.id, verificationCode, expiresAt);
          
          // Send verification email
          if (resend) {
            try {
              await resend.emails.send({
                from: "myclever AI <onboarding@resend.dev>",
                to: email,
                subject: "Verify your email - myclever AI",
                html: createBrandedEmail("Verify your email", createVerificationCodeContent(verificationCode, false)),
              });
            } catch (emailError) {
              console.error("Failed to send verification email:", emailError);
            }
          }
          
          return res.status(200).json({ 
            requiresVerification: true, 
            userId: existingUser.id,
            email: existingUser.email,
            message: "Verification code sent to your email" 
          });
        }
        return res.status(400).send("Email already exists");
      }

      // Generate verification code
      const verificationCode = generateVerificationCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      const user = await storage.createUser({
        name,
        email,
        password: await hashPassword(password),
      });

      // Set verification code
      await storage.setVerificationCode(user.id, verificationCode, expiresAt);

      // Create default workspace for the user with country
      const workspace = await storage.createWorkspace({
        name: `${name}'s Workspace`,
        ownerId: user.id,
        country: country || "us",
      });

      // Add user as workspace member
      await storage.addWorkspaceMember({
        workspaceId: workspace.id,
        userId: user.id,
        role: "owner",
      });

      // Send verification email
      if (resend) {
        try {
          const emailResult = await resend.emails.send({
            from: "myclever AI <onboarding@resend.dev>",
            to: email,
            subject: "Welcome to myclever AI - Verify your email",
            html: createBrandedEmail("Welcome to myclever AI", createVerificationCodeContent(verificationCode, true)),
          });
          console.log("Verification email sent successfully to:", email, "- Resend response:", JSON.stringify(emailResult));
        } catch (emailError: any) {
          console.error("Failed to send verification email:", emailError?.message || emailError);
          console.error("Full Resend error:", JSON.stringify(emailError, null, 2));
        }
      } else {
        // For development without Resend, log the code
        console.log(`[DEV - NO RESEND] Verification code for ${email}: ${verificationCode}`);
      }

      // Return user info but don't log in yet - requires verification
      // Include code for demo purposes (email delivery can be unreliable with shared domains)
      res.status(201).json({ 
        requiresVerification: true, 
        userId: user.id,
        email: user.email,
        message: "Verification code sent to your email",
        demoCode: verificationCode // For demo - remove in production with verified domain
      });
    } catch (error) {
      next(error);
    }
  });

  // Verify email endpoint
  app.post("/api/verify-email", authRateLimiter, async (req, res, next) => {
    try {
      const { userId, code, plan } = req.body;

      if (!userId || !code) {
        return res.status(400).json({ message: "User ID and verification code are required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.emailVerified) {
        // Already verified, just log them in
        req.login(user, (err) => {
          if (err) return next(err);
          return res.json({ success: true, user, alreadyVerified: true });
        });
        return;
      }

      if (!user.verificationCode || !user.verificationCodeExpiry) {
        return res.status(400).json({ message: "No verification code found. Please request a new one." });
      }

      if (new Date() > user.verificationCodeExpiry) {
        return res.status(400).json({ message: "Verification code has expired. Please request a new one." });
      }

      if (user.verificationCode !== code) {
        return res.status(400).json({ message: "Invalid verification code" });
      }

      // Mark email as verified
      await storage.verifyEmail(userId);

      // Log the user in
      req.login(user, (err) => {
        if (err) return next(err);
        res.json({ success: true, user, plan });
      });
    } catch (error) {
      next(error);
    }
  });

  // Resend verification code
  app.post("/api/resend-verification", authRateLimiter, async (req, res, next) => {
    try {
      const { userId } = req.body;

      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.emailVerified) {
        return res.status(400).json({ message: "Email already verified" });
      }

      const verificationCode = generateVerificationCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      await storage.setVerificationCode(userId, verificationCode, expiresAt);

      // Send verification email
      if (resend) {
        try {
          await resend.emails.send({
            from: "myclever AI <onboarding@resend.dev>",
            to: user.email,
            subject: "Your new verification code - myclever AI",
            html: createBrandedEmail("New verification code", createVerificationCodeContent(verificationCode, false)),
          });
        } catch (emailError) {
          console.error("Failed to send verification email:", emailError);
        }
      } else {
        // GDPR: Don't log email addresses - only log user ID
        console.log(`[DEV] New verification code for user ${user.id}: ${verificationCode}`);
      }

      // Include code for demo purposes (email delivery can be unreliable with shared domains)
      res.json({ 
        message: "Verification code sent",
        demoCode: verificationCode // For demo - remove in production with verified domain
      });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/login", authRateLimiter, (req, res, next) => {
    passport.authenticate("local", (err: Error | null, user: SelectUser | false, info: any) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Check if 2FA is enabled
      if (user.twoFactorEnabled) {
        // Don't log in yet - return 2FA required response
        return res.status(200).json({
          requires2FA: true,
          userId: user.id,
          message: "Two-factor authentication required"
        });
      }

      // No 2FA, log in normally
      req.login(user, (loginErr) => {
        if (loginErr) return next(loginErr);
        res.status(200).json(user);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json(req.user);
  });

  app.post("/api/user/change-password", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const { currentPassword, newPassword } = req.body;
      const user = req.user as SelectUser;

      // Check if user has a password (Google-only users don't)
      if (!user.password) {
        return res.status(400).json({ message: "You signed in with Google. Please set a password first." });
      }

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current and new password are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters" });
      }

      // Verify current password
      const isValidPassword = await comparePasswords(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      // Hash new password and update
      const hashedPassword = await hashPassword(newPassword);
      await storage.updateUserPassword(user.id, hashedPassword);

      // Get updated user and return it
      const updatedUser = await storage.getUser(user.id);
      res.json(updatedUser);
    } catch (error) {
      console.error("Password change error:", error);
      res.status(500).json({ message: "Failed to change password" });
    }
  });

  // Two-Factor Authentication routes
  
  // Get 2FA status
  app.get("/api/user/2fa/status", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as SelectUser;
    res.json({
      enabled: !!user.twoFactorEnabled,
      enabledAt: user.twoFactorEnabled,
      backupCodesRemaining: (user.twoFactorBackupCodes as string[] || []).length
    });
  });

  // Generate 2FA setup (secret + QR code)
  app.post("/api/user/2fa/setup", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as SelectUser;

    try {
      // Generate a new secret
      const secret = authenticator.generateSecret();
      
      // Store the secret (not enabled yet)
      await storage.setTwoFactorSecret(user.id, secret);

      // Generate OTP auth URL for QR code
      const otpauthUrl = authenticator.keyuri(user.email, "myclever AI", secret);
      
      // Generate QR code as data URL
      const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

      res.json({
        secret,
        qrCode: qrCodeDataUrl,
        otpauthUrl
      });
    } catch (error) {
      console.error("2FA setup error:", error);
      res.status(500).json({ message: "Failed to setup 2FA" });
    }
  });

  // Verify and enable 2FA
  app.post("/api/user/2fa/enable", authRateLimiter, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as SelectUser;
    const { code } = req.body;

    try {
      if (!user.twoFactorSecret) {
        return res.status(400).json({ message: "Please set up 2FA first" });
      }

      // Verify the TOTP code
      const isValid = authenticator.verify({ token: code, secret: user.twoFactorSecret });
      if (!isValid) {
        return res.status(400).json({ message: "Invalid verification code" });
      }

      // Generate 10 backup codes
      const backupCodes: string[] = [];
      for (let i = 0; i < 10; i++) {
        backupCodes.push(randomBytes(4).toString("hex").toUpperCase());
      }

      // Enable 2FA with backup codes
      await storage.enableTwoFactor(user.id, backupCodes);

      res.json({
        success: true,
        backupCodes,
        message: "Two-factor authentication enabled successfully"
      });
    } catch (error) {
      console.error("2FA enable error:", error);
      res.status(500).json({ message: "Failed to enable 2FA" });
    }
  });

  // Disable 2FA
  app.post("/api/user/2fa/disable", authRateLimiter, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as SelectUser;
    const { code, password } = req.body;

    try {
      if (!user.twoFactorEnabled) {
        return res.status(400).json({ message: "2FA is not enabled" });
      }

      // Verify password for additional security
      if (user.password) {
        const isValidPassword = await comparePasswords(password, user.password);
        if (!isValidPassword) {
          return res.status(400).json({ message: "Incorrect password" });
        }
      }

      // Verify TOTP code or backup code
      let isValidCode = false;
      if (user.twoFactorSecret) {
        isValidCode = authenticator.verify({ token: code, secret: user.twoFactorSecret });
      }
      
      if (!isValidCode) {
        // Try backup code (normalize to uppercase for comparison)
        const backupCodes = user.twoFactorBackupCodes as string[] || [];
        const normalizedCode = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (backupCodes.includes(normalizedCode)) {
          isValidCode = true;
          await storage.consumeBackupCode(user.id, normalizedCode);
        }
      }

      if (!isValidCode) {
        return res.status(400).json({ message: "Invalid verification code" });
      }

      await storage.disableTwoFactor(user.id);

      res.json({ success: true, message: "Two-factor authentication disabled" });
    } catch (error) {
      console.error("2FA disable error:", error);
      res.status(500).json({ message: "Failed to disable 2FA" });
    }
  });

  // Regenerate backup codes
  app.post("/api/user/2fa/regenerate-codes", authRateLimiter, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const user = req.user as SelectUser;
    const { code } = req.body;

    try {
      if (!user.twoFactorEnabled || !user.twoFactorSecret) {
        return res.status(400).json({ message: "2FA is not enabled" });
      }

      // Verify TOTP code
      const isValid = authenticator.verify({ token: code, secret: user.twoFactorSecret });
      if (!isValid) {
        return res.status(400).json({ message: "Invalid verification code" });
      }

      // Generate new backup codes
      const backupCodes: string[] = [];
      for (let i = 0; i < 10; i++) {
        backupCodes.push(randomBytes(4).toString("hex").toUpperCase());
      }

      await storage.enableTwoFactor(user.id, backupCodes);

      res.json({
        success: true,
        backupCodes,
        message: "Backup codes regenerated successfully"
      });
    } catch (error) {
      console.error("Regenerate codes error:", error);
      res.status(500).json({ message: "Failed to regenerate backup codes" });
    }
  });

  // Verify 2FA during login (for pending 2FA sessions)
  app.post("/api/auth/2fa/verify", authRateLimiter, async (req, res) => {
    const { userId, code } = req.body;

    try {
      if (!userId || !code) {
        return res.status(400).json({ message: "User ID and code are required" });
      }

      const user = await storage.getUser(userId);
      if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
        return res.status(400).json({ message: "Invalid request" });
      }

      // Try TOTP code first
      let isValid = authenticator.verify({ token: code, secret: user.twoFactorSecret });
      
      // If TOTP fails, try backup code (normalize to uppercase and remove any non-alphanumeric)
      if (!isValid) {
        const backupCodes = user.twoFactorBackupCodes as string[] || [];
        const normalizedCode = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (backupCodes.includes(normalizedCode)) {
          isValid = true;
          await storage.consumeBackupCode(user.id, normalizedCode);
        }
      }

      if (!isValid) {
        return res.status(400).json({ message: "Invalid verification code" });
      }

      // Log the user in
      req.login(user, (err) => {
        if (err) {
          console.error("Login error after 2FA:", err);
          return res.status(500).json({ message: "Login failed" });
        }
        res.json({ success: true, user });
      });
    } catch (error) {
      console.error("2FA verify error:", error);
      res.status(500).json({ message: "Verification failed" });
    }
  });

  // Google OAuth routes
  app.get("/api/auth/google", (req, res, next) => {
    // Store the plan in session for after OAuth completes
    const plan = req.query.plan as string;
    if (plan) {
      (req.session as any).pendingPlan = plan;
    }
    passport.authenticate("google", { scope: ["profile", "email"] })(req, res, next);
  });

  app.get(
    "/api/auth/google/callback",
    passport.authenticate("google", { failureRedirect: "/login?error=google_auth_failed" }),
    (req, res) => {
      // Get the pending plan from session
      const pendingPlan = (req.session as any).pendingPlan;
      delete (req.session as any).pendingPlan;

      // Check if this is a new user (needs onboarding)
      const user = req.user as SelectUser;
      
      // Redirect based on whether user needs onboarding
      if (pendingPlan) {
        // New signup with plan - go to checkout
        res.redirect(`/onboarding/checkout?plan=${pendingPlan}`);
      } else {
        // Regular login - go to dashboard
        res.redirect("/");
      }
    }
  );

  // Check if Google auth is available
  app.get("/api/auth/google/available", (req, res) => {
    const available = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
    res.json({ available });
  });

  // GDPR: Delete user account - permanently removes all user data
  app.delete("/api/account", async (req, res, next) => {
    try {
      if (!req.isAuthenticated() || !req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = req.user as SelectUser;
      const { password, confirmDelete } = req.body;

      // Require explicit confirmation
      if (confirmDelete !== "DELETE MY ACCOUNT") {
        return res.status(400).json({ message: "Please type 'DELETE MY ACCOUNT' to confirm" });
      }

      // Verify password for users with passwords (non-Google-only users)
      if (user.password) {
        const crypto = await import("crypto");
        const [hash, salt] = user.password.split(".");
        const hashBuffer = Buffer.from(hash, "hex");
        const buf = await new Promise<Buffer>((resolve, reject) => {
          crypto.scrypt(password, salt, 64, (err, derivedKey) => {
            if (err) reject(err);
            else resolve(derivedKey);
          });
        });
        
        if (!crypto.timingSafeEqual(hashBuffer, buf)) {
          return res.status(401).json({ message: "Incorrect password" });
        }
      }

      // Log out the user first
      req.logout((logoutErr) => {
        if (logoutErr) {
          console.error("Error during logout:", logoutErr);
        }
      });

      // Delete the user account and all associated data
      await storage.deleteUserAccount(user.id);

      // Destroy the session
      req.session.destroy((err) => {
        if (err) {
          console.error("Error destroying session:", err);
        }
      });

      res.json({ message: "Account deleted successfully" });
    } catch (error) {
      console.error("Error deleting account:", error);
      next(error);
    }
  });
}
