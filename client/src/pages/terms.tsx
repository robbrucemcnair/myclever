import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";

export default function Terms() {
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
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Terms & Conditions</h1>
            <p className="text-muted-foreground">Last updated: November 2024</p>
          </div>
        </section>

        <section className="py-12 md:py-16 px-4 md:px-6">
          <div className="max-w-3xl mx-auto prose prose-gray dark:prose-invert">
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold mb-4">1. Introduction</h2>
                <p className="text-muted-foreground leading-relaxed">
                  These Terms and Conditions govern your use of the GoalPilot platform operated by GoalPilot AI Ltd, 
                  a company registered in England and Wales. By accessing or using our service, you agree to be bound 
                  by these terms in accordance with UK law.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">2. Definitions</h2>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">"Service"</strong> refers to the GoalPilot platform, including all features, tools, and functionalities.</li>
                  <li><strong className="text-foreground">"User"</strong> refers to any individual or business entity that creates an account and uses the Service.</li>
                  <li><strong className="text-foreground">"Company", "We", "Us"</strong> refers to GoalPilot AI Ltd.</li>
                  <li><strong className="text-foreground">"Connected Data"</strong> refers to business data accessed through integrations you authorise.</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">3. Account Registration</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  To use GoalPilot, you must create an account and provide accurate, complete information. You are responsible for:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Maintaining the confidentiality of your account credentials</li>
                  <li>All activities that occur under your account</li>
                  <li>Notifying us immediately of any unauthorised access</li>
                  <li>Ensuring your account information remains current and accurate</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">4. Subscription Plans & Payment</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  GoalPilot offers subscription-based access with the following terms:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">Free Trial:</strong> 14-day free trial period for new users</li>
                  <li><strong className="text-foreground">Billing:</strong> Subscriptions are billed monthly in British Pounds (GBP)</li>
                  <li><strong className="text-foreground">Payment:</strong> Processed securely through Stripe</li>
                  <li><strong className="text-foreground">Cancellation:</strong> You may cancel at any time; access continues until the end of the billing period</li>
                  <li><strong className="text-foreground">Refunds:</strong> We do not offer refunds for partial subscription periods</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">5. Data Usage & Privacy</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Your data is handled according to your chosen subscription plan. These terms constitute binding contractual commitments:
                </p>
                
                <div className="p-4 bg-muted/30 rounded-lg mb-4">
                  <h3 className="font-semibold mb-2">Essential Plan</h3>
                  <p className="text-muted-foreground text-sm">
                    Anonymised business data may be used for aggregate benchmarking insights to improve industry-wide analytics. 
                    All personally identifiable information is removed before any such use. Your data helps improve insights for the GoalPilot community.
                  </p>
                </div>

                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 mb-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    Pro Plan - Contractual Privacy Guarantee
                    <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">Binding Commitment</span>
                  </h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    GoalPilot AI Ltd contractually commits to Pro Plan subscribers that:
                  </p>
                  <ul className="list-disc pl-6 space-y-1 text-muted-foreground text-sm">
                    <li><strong className="text-foreground">Your data will never be used to train AI models</strong> - We will not use your data to train, improve, or develop any artificial intelligence or machine learning models</li>
                    <li><strong className="text-foreground">Your data will never be used for benchmarking</strong> - We will not include your data in any aggregate analytics, benchmarking, or industry reports</li>
                    <li><strong className="text-foreground">Your data will never be shared with third parties</strong> - Beyond service providers who process data solely to deliver the service to you</li>
                  </ul>
                  <p className="text-muted-foreground text-sm mt-3">
                    This guarantee is equivalent to enterprise-grade privacy commitments such as ChatGPT Enterprise. 
                    Breach of this commitment entitles you to terminate your subscription and receive a pro-rata refund.
                  </p>
                </div>

                <p className="text-muted-foreground leading-relaxed">
                  Full details are available in our <Link href="/privacy" className="text-primary underline">Privacy Policy</Link>, 
                  which forms part of these Terms.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">6. Third-Party Integrations</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  GoalPilot connects to third-party services (e.g., Xero, Shopify, HubSpot) to provide insights. By connecting these services:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>You authorise GoalPilot to access data from these services on your behalf</li>
                  <li>You confirm you have the right to grant such access</li>
                  <li>You understand we are not responsible for the availability or accuracy of third-party services</li>
                  <li>You may disconnect integrations at any time through your account settings</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">7. AI-Generated Insights</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  GoalPilot uses artificial intelligence to generate business insights and recommendations. You acknowledge that:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>AI-generated insights are suggestions and should not replace professional business advice</li>
                  <li>We do not guarantee specific business outcomes from following recommendations</li>
                  <li>You are solely responsible for business decisions made based on our insights</li>
                  <li>The accuracy of insights depends on the quality and completeness of your connected data</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">8. Acceptable Use</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  You agree not to:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Use the Service for any unlawful purpose</li>
                  <li>Attempt to gain unauthorised access to our systems</li>
                  <li>Share your account credentials with others</li>
                  <li>Resell or redistribute access to the Service</li>
                  <li>Use automated systems to access the Service without permission</li>
                  <li>Interfere with the proper functioning of the Service</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">9. Intellectual Property</h2>
                <p className="text-muted-foreground leading-relaxed">
                  The GoalPilot platform, including its design, features, and content, is owned by GoalPilot AI Ltd 
                  and protected by UK and international intellectual property laws. You retain ownership of your 
                  business data. We grant you a limited, non-exclusive licence to use the Service for your 
                  internal business purposes.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">10. Limitation of Liability</h2>
                <p className="text-muted-foreground leading-relaxed">
                  To the maximum extent permitted by UK law, GoalPilot AI Ltd shall not be liable for any indirect, 
                  incidental, special, consequential, or punitive damages, including loss of profits, data, or 
                  business opportunities. Our total liability shall not exceed the amount you paid for the Service 
                  in the 12 months preceding the claim.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">11. Termination</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Either party may terminate this agreement:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>You may cancel your subscription at any time through your account settings</li>
                  <li>We may suspend or terminate accounts that violate these terms</li>
                  <li>Upon termination, your right to access the Service ends immediately</li>
                  <li>You may request deletion of your data in accordance with UK GDPR</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">12. Changes to Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We may update these terms from time to time. We will notify you of significant changes via email 
                  or through the Service. Continued use of the Service after changes constitutes acceptance of the 
                  updated terms.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">13. Governing Law</h2>
                <p className="text-muted-foreground leading-relaxed">
                  These Terms are governed by the laws of England and Wales. Any disputes shall be subject to the 
                  exclusive jurisdiction of the courts of England and Wales.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">14. Contact Us</h2>
                <p className="text-muted-foreground leading-relaxed">
                  If you have questions about these Terms, please contact us:
                </p>
                <div className="mt-4 p-4 bg-card rounded-lg">
                  <p className="text-foreground font-semibold">GoalPilot AI Ltd</p>
                  <p className="text-muted-foreground">Email: legal@goalpilot.ai</p>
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
