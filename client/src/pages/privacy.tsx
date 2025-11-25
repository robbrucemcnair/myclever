import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, Shield, Lock, Eye, Trash2 } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";

export default function Privacy() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background">
        <div className="flex h-16 items-center px-4 md:px-6 justify-between">
          <Link href="/">
            <div className="cursor-pointer hover-elevate active-elevate-2 px-2 py-1 rounded-md flex items-center">
              <img src={logoImage} alt="GoalPilot" className="h-10 w-10 object-contain" />
              <span className="font-bold text-lg leading-tight translate-y-[4px] -ml-0.5">GoalPilot</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <Link href="/app">
                <Button size="sm" data-testid="button-dashboard">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/auth">
                  <Button variant="outline" size="sm" data-testid="button-login-nav">
                    Log In
                  </Button>
                </Link>
                <Link href="/auth">
                  <Button size="sm" data-testid="button-signup-nav">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <SheetHeader className="mb-6">
                <h2 className="text-lg font-semibold">Menu</h2>
              </SheetHeader>
              <nav className="flex flex-col gap-2">
                <Link href="/pricing" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-pricing">
                    Pricing
                  </Button>
                </Link>
                <Link href="/features" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-features">
                    Features
                  </Button>
                </Link>
                <Link href="/about-us" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-about">
                    About Us
                  </Button>
                </Link>
                <div className="border-t my-2"></div>
                <Link href="/terms" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-terms">
                    Terms & Conditions
                  </Button>
                </Link>
                <Link href="/privacy" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-privacy">
                    Privacy Policy
                  </Button>
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="w-full">
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Data Security & Privacy</h1>
            <p className="text-muted-foreground">Last updated: November 2024</p>
          </div>
        </section>

        <section className="py-12 md:py-16 px-4 md:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              <Card className="p-6 space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">UK GDPR Compliant</h3>
                <p className="text-sm text-muted-foreground">
                  Fully compliant with UK GDPR and the Data Protection Act 2018. Your rights are protected.
                </p>
              </Card>

              <Card className="p-6 space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <Lock className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">Enterprise-Grade Security</h3>
                <p className="text-sm text-muted-foreground">
                  256-bit encryption, secure data centres, and regular security audits protect your information.
                </p>
              </Card>

              <Card className="p-6 space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <Eye className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">Full Transparency</h3>
                <p className="text-sm text-muted-foreground">
                  We tell you exactly what data we collect, why, and how it's used. No hidden practices.
                </p>
              </Card>

              <Card className="p-6 space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <Trash2 className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">Right to Deletion</h3>
                <p className="text-sm text-muted-foreground">
                  Request complete deletion of your data at any time. We'll remove everything within 30 days.
                </p>
              </Card>
            </div>

            <div className="max-w-3xl mx-auto space-y-8">
              <div>
                <h2 className="text-2xl font-bold mb-4">1. Who We Are</h2>
                <p className="text-muted-foreground leading-relaxed">
                  GoalPilot AI Ltd is the data controller for personal data collected through the GoalPilot platform. 
                  We are registered in England and Wales and comply with the UK General Data Protection Regulation (UK GDPR) 
                  and the Data Protection Act 2018.
                </p>
                <div className="mt-4 p-4 bg-card rounded-lg">
                  <p className="text-foreground font-semibold">Data Controller:</p>
                  <p className="text-muted-foreground">GoalPilot AI Ltd</p>
                  <p className="text-muted-foreground">Email: privacy@goalpilot.ai</p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">2. Data We Collect</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We collect and process the following categories of personal data:
                </p>
                
                <h3 className="font-semibold text-lg mt-6 mb-3">Account Information</h3>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Email address and password (encrypted)</li>
                  <li>Business name and type</li>
                  <li>Subscription and billing information</li>
                </ul>

                <h3 className="font-semibold text-lg mt-6 mb-3">Connected Business Data</h3>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Financial data from accounting software (e.g., Xero, QuickBooks)</li>
                  <li>Sales data from e-commerce platforms (e.g., Shopify)</li>
                  <li>Customer data from CRM systems (e.g., HubSpot)</li>
                  <li>Marketing data from email platforms (e.g., Mailchimp)</li>
                </ul>

                <h3 className="font-semibold text-lg mt-6 mb-3">Usage Data</h3>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Goals you create and track</li>
                  <li>Insights generated and actions taken</li>
                  <li>Feature usage and interaction patterns</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">3. How We Use Your Data</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We use your data for the following purposes:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">Service Delivery:</strong> To provide AI-powered insights and recommendations based on your business data</li>
                  <li><strong className="text-foreground">Account Management:</strong> To manage your subscription, billing, and account preferences</li>
                  <li><strong className="text-foreground">Communication:</strong> To send important updates about your account and the service</li>
                  <li><strong className="text-foreground">Improvement:</strong> To enhance our platform based on usage patterns (with consent)</li>
                </ul>
              </div>

              <div className="bg-card p-6 rounded-lg border-2 border-primary">
                <h2 className="text-2xl font-bold mb-4">4. Data Usage by Plan</h2>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  Your subscription plan determines how your data may be used beyond providing the core service:
                </p>

                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Essential Plan</h3>
                    <p className="text-muted-foreground mb-3">
                      Your anonymised business data may be used to improve aggregate benchmarking insights for the GoalPilot community.
                    </p>
                    <ul className="list-disc pl-6 space-y-1 text-muted-foreground text-sm">
                      <li>All identifying information is removed before analysis</li>
                      <li>Data is aggregated with other businesses in your sector</li>
                      <li>Helps create industry benchmarks and insights</li>
                      <li>No individual business can be identified</li>
                    </ul>
                  </div>

                  <div className="pt-4 border-t">
                    <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                      Pro Plan
                      <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">100% Private</span>
                    </h3>
                    <p className="text-muted-foreground mb-3">
                      <strong className="text-foreground">Contractual Commitment:</strong> As a Pro Plan subscriber, GoalPilot AI Ltd 
                      contractually commits that your data is completely private and will never be used for any purpose beyond 
                      providing your personal insights. This is a binding commitment forming part of your subscription agreement.
                    </p>
                    <ul className="list-disc pl-6 space-y-1 text-muted-foreground text-sm">
                      <li><strong className="text-foreground">Your data is never used to train AI models</strong> - We do not use Pro plan data to train, improve, or develop any AI or machine learning models</li>
                      <li><strong className="text-foreground">Your data is never used for benchmarking</strong> - We do not include Pro plan data in any aggregate analytics, benchmarking, or industry reports</li>
                      <li><strong className="text-foreground">Your data is never shared with third parties</strong> - Beyond the service providers listed in Section 8 who process data solely to deliver the service to you</li>
                      <li><strong className="text-foreground">Enterprise-grade privacy guarantee</strong> - Equivalent to ChatGPT Enterprise and similar premium AI service commitments</li>
                    </ul>
                    <p className="text-muted-foreground mt-3 text-sm">
                      This commitment is enforceable under UK law and forms part of your Terms of Service.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">5. Legal Basis for Processing</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Under UK GDPR, we process your personal data on the following legal bases:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">Contract:</strong> Processing necessary to provide the GoalPilot service you subscribed to</li>
                  <li><strong className="text-foreground">Consent:</strong> Where you have given explicit consent (e.g., marketing communications)</li>
                  <li><strong className="text-foreground">Legitimate Interest:</strong> For service improvements and security purposes</li>
                  <li><strong className="text-foreground">Legal Obligation:</strong> Where required by UK law or regulation</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">6. Your Rights Under UK GDPR</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  You have the following rights regarding your personal data:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">Right of Access:</strong> Request a copy of your personal data</li>
                  <li><strong className="text-foreground">Right to Rectification:</strong> Request correction of inaccurate data</li>
                  <li><strong className="text-foreground">Right to Erasure:</strong> Request deletion of your data ("right to be forgotten")</li>
                  <li><strong className="text-foreground">Right to Restrict Processing:</strong> Limit how we use your data</li>
                  <li><strong className="text-foreground">Right to Data Portability:</strong> Receive your data in a machine-readable format</li>
                  <li><strong className="text-foreground">Right to Object:</strong> Object to processing based on legitimate interests</li>
                  <li><strong className="text-foreground">Right to Withdraw Consent:</strong> Withdraw consent at any time where processing is based on consent</li>
                </ul>
                <p className="text-muted-foreground mt-4">
                  To exercise any of these rights, contact us at privacy@goalpilot.ai. We will respond within 30 days.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">7. Data Security</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We implement robust security measures to protect your data:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>256-bit TLS encryption for data in transit</li>
                  <li>AES-256 encryption for data at rest</li>
                  <li>Regular security audits and penetration testing</li>
                  <li>Access controls and authentication requirements</li>
                  <li>Secure data centres with physical security measures</li>
                  <li>Employee training on data protection</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">8. Third-Party Services</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We use trusted third-party services to provide the GoalPilot platform:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">Stripe:</strong> Payment processing (PCI DSS compliant)</li>
                  <li><strong className="text-foreground">OpenAI:</strong> AI analysis (with Pro plan data exclusion from training)</li>
                  <li><strong className="text-foreground">Neon:</strong> Database hosting (SOC 2 compliant)</li>
                  <li><strong className="text-foreground">Integration Partners:</strong> Xero, Shopify, HubSpot, etc. (subject to their privacy policies)</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">9. International Transfers</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Some of our service providers operate outside the UK. Where personal data is transferred internationally, 
                  we ensure appropriate safeguards are in place, including Standard Contractual Clauses approved by the 
                  UK Information Commissioner's Office (ICO) and adequacy decisions.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">10. Data Retention</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  We retain your data for as long as necessary to provide the service:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">Active Accounts:</strong> Data retained while your subscription is active</li>
                  <li><strong className="text-foreground">Cancelled Accounts:</strong> Data deleted within 90 days of cancellation</li>
                  <li><strong className="text-foreground">Deletion Requests:</strong> Data deleted within 30 days of request</li>
                  <li><strong className="text-foreground">Legal Requirements:</strong> Some data may be retained for legal or regulatory compliance</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">11. Cookies</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We use essential cookies to provide the GoalPilot service. These are necessary for authentication 
                  and security. We do not use advertising or tracking cookies. For more information, see our cookie notice.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">12. Changes to This Policy</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We may update this Privacy Policy from time to time. We will notify you of significant changes 
                  via email or through the Service. The "Last updated" date at the top indicates when this policy 
                  was last revised.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">13. Complaints</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  If you have concerns about how we handle your data, you have the right to lodge a complaint with 
                  the Information Commissioner's Office (ICO):
                </p>
                <div className="p-4 bg-card rounded-lg">
                  <p className="text-foreground font-semibold">Information Commissioner's Office</p>
                  <p className="text-muted-foreground">Website: ico.org.uk</p>
                  <p className="text-muted-foreground">Phone: 0303 123 1113</p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">14. Contact Us</h2>
                <p className="text-muted-foreground leading-relaxed">
                  For any privacy-related questions or to exercise your rights:
                </p>
                <div className="mt-4 p-4 bg-card rounded-lg">
                  <p className="text-foreground font-semibold">GoalPilot AI Ltd</p>
                  <p className="text-muted-foreground">Data Protection Officer</p>
                  <p className="text-muted-foreground">Email: privacy@goalpilot.ai</p>
                  <p className="text-muted-foreground">United Kingdom</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 md:py-12 px-4 md:px-6 border-t">
        <div className="max-w-6xl mx-auto flex flex-col items-center gap-4">
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link href="/terms" className="hover:text-foreground">Terms & Conditions</Link>
            <Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link>
            <Link href="/contact" className="hover:text-foreground">Contact</Link>
          </div>
          <p className="text-xs md:text-sm text-muted-foreground">© 2024 GoalPilot AI Ltd - Hit Your Targets, Every Time</p>
        </div>
      </footer>
    </div>
  );
}
