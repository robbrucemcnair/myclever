import { Link } from "wouter";
import { PublicHeader } from "@/components/public-header";

export default function Terms() {
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />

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
                  These Terms and Conditions govern your use of the myclever AI platform operated by myclever AI Ltd, 
                  a company registered in England and Wales. By accessing or using our service, you agree to be bound 
                  by these terms in accordance with UK law.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">2. Definitions</h2>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">"Service"</strong> refers to the myclever AI platform, including all features, tools, and functionalities.</li>
                  <li><strong className="text-foreground">"User"</strong> refers to any individual or business entity that creates an account and uses the Service.</li>
                  <li><strong className="text-foreground">"Company", "We", "Us"</strong> refers to myclever AI Ltd.</li>
                  <li><strong className="text-foreground">"Connected Data"</strong> refers to business data accessed through integrations you authorise.</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">3. Account Registration</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  To use myclever AI, you must create an account and provide accurate, complete information. You are responsible for:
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
                  myclever AI offers subscription-based access with the following terms:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">Free Trial:</strong> 14-day free trial period for new users</li>
                  <li><strong className="text-foreground">Billing:</strong> Subscriptions are billed monthly or annually in your local currency (GBP, USD, or CAD)</li>
                  <li><strong className="text-foreground">Payment:</strong> Processed securely through Stripe</li>
                  <li><strong className="text-foreground">Cancellation:</strong> You may cancel at any time; access continues until the end of the billing period</li>
                  <li><strong className="text-foreground">Refunds:</strong> We do not offer refunds for partial subscription periods</li>
                </ul>
                
                <div className="mt-6 space-y-4">
                  <h3 className="font-semibold text-lg">Plan Entitlements</h3>
                  <div className="grid gap-4">
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <p className="font-medium mb-2">Core Plan</p>
                      <p className="text-sm text-muted-foreground">3 tool connections, 1 active goal, 1 user seat, weekly action plans</p>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <p className="font-medium mb-2">Pro Plan</p>
                      <p className="text-sm text-muted-foreground">8 tool connections, 3 active goals, 3 user seats, on-demand action plans, 100% private data</p>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <p className="font-medium mb-2">Scale Plan</p>
                      <p className="text-sm text-muted-foreground">20 tool connections, 10 active goals, 5 user seats, on-demand action plans, team features, priority support, 100% private data</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <h3 className="font-semibold text-lg">Active Goal Policy</h3>
                  <p className="text-sm text-muted-foreground">
                    Each plan includes a limit on the number of concurrent active goals. An "active goal" is any goal currently 
                    being tracked for AI-generated insights and action plans. Goals that are completed or archived do not count 
                    toward your active goal limit.
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-sm text-muted-foreground">
                    <li><strong className="text-foreground">Goal Activation:</strong> Creating a new goal or reactivating an archived goal counts as an activation</li>
                    <li><strong className="text-foreground">Edit Window:</strong> You have 15 minutes after activating a goal to edit its details without using additional activation credits</li>
                    <li><strong className="text-foreground">Courtesy Swap:</strong> Once per billing cycle, you may replace an active goal even if you have reached your limit</li>
                    <li><strong className="text-foreground">Completing Goals:</strong> Marking a goal as complete frees up a slot for a new goal</li>
                    <li><strong className="text-foreground">Archiving Goals:</strong> Archived goals do not count toward your active goal limit</li>
                  </ul>
                  <p className="text-sm text-muted-foreground">
                    To increase your active goal limit, upgrade to a higher plan. Plan changes take effect immediately.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">5. Data Usage & Privacy</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Your data is handled according to your chosen subscription plan. These terms constitute binding contractual commitments:
                </p>
                
                <div className="p-4 bg-muted/30 rounded-lg mb-4">
                  <h3 className="font-semibold mb-2">Core Plan</h3>
                  <p className="text-muted-foreground text-sm">
                    Anonymised business data may be used for aggregate benchmarking insights to improve industry-wide analytics. 
                    All personally identifiable information is removed before any such use. Your data helps improve insights for the myclever AI community.
                  </p>
                </div>

                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 mb-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    Pro & Scale Plans - Contractual Privacy Guarantee
                    <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">Binding Commitment</span>
                  </h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    myclever AI Ltd contractually commits to Pro and Scale Plan subscribers that:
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
                  myclever AI connects to third-party services (e.g., Xero, Shopify, HubSpot) to provide insights. By connecting these services:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>You authorise myclever AI to access data from these services on your behalf</li>
                  <li>You confirm you have the right to grant such access</li>
                  <li>You understand we are not responsible for the availability or accuracy of third-party services</li>
                  <li>You may disconnect integrations at any time through your account settings</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">7. AI-Generated Insights</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  myclever AI uses artificial intelligence to generate business insights and recommendations. You acknowledge that:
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
                  The myclever AI platform, including its design, features, and content, is owned by myclever AI Ltd 
                  and protected by UK and international intellectual property laws. You retain ownership of your 
                  business data. We grant you a limited, non-exclusive licence to use the Service for your 
                  internal business purposes.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-4">10. Limitation of Liability</h2>
                <p className="text-muted-foreground leading-relaxed">
                  To the maximum extent permitted by UK law, myclever AI Ltd shall not be liable for any indirect, 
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
                  <p className="text-foreground font-semibold">myclever AI Ltd</p>
                  <p className="text-muted-foreground">Email: legal@myclever.ai</p>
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
          <p className="text-xs md:text-sm text-muted-foreground">© 2024 myclever AI Ltd - Your business, thinking as one.</p>
        </div>
      </footer>
    </div>
  );
}
