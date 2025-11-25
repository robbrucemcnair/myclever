import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";

const faqItems = [
  {
    category: "Getting Started",
    items: [
      {
        q: "How long does setup take?",
        a: "Most users are up and running in under 5 minutes. Just sign up, connect your data sources, and tell us your business goal.",
      },
      {
        q: "Do I need a credit card to start?",
        a: "No. You can start completely free with full access to our AI insights. Only upgrade when you need advanced features.",
      },
      {
        q: "What tools can I connect?",
        a: "We support 30+ business tools including Xero, Sage, Shopify, HubSpot, Pipedrive, Toggl, Harvest, GA4, Mailchimp, and many more.",
      },
    ],
  },
  {
    category: "How It Works",
    items: [
      {
        q: "How does the AI generate insights?",
        a: "Our AI analyzes your connected business data (financials, sales, time tracking, etc.) against your goals to identify the highest-impact opportunities.",
      },
      {
        q: "Can I trust the recommendations?",
        a: "Our AI is trained on successful small business strategies. Recommendations are based on your actual data, not guesses. You always have final say.",
      },
      {
        q: "How often are insights updated?",
        a: "Insights are generated on-demand when you request them. Your data stays current with real-time connections to your tools.",
      },
    ],
  },
  {
    category: "Pricing & Billing",
    items: [
      {
        q: "What's included in the free plan?",
        a: "Goal setting & tracking, AI-powered action plans, basic insights, and email summaries. Upgrade to Pro to unlock data connections and advanced features.",
      },
      {
        q: "Can I cancel anytime?",
        a: "Yes. No lock-in, no cancellation fees. Cancel your subscription at any time from your settings.",
      },
      {
        q: "Is there a refund policy?",
        a: "We offer 14-day money-back guarantee on annual plans if you're not satisfied.",
      },
    ],
  },
  {
    category: "Data & Security",
    items: [
      {
        q: "Is my data secure?",
        a: "We use enterprise-grade encryption (SSL/TLS) for all data in transit. Your data is encrypted at rest and never shared with third parties.",
      },
      {
        q: "Where is my data stored?",
        a: "Data is stored on secure, compliant servers in the UK and EU. We comply with GDPR and maintain SOC 2 certification.",
      },
      {
        q: "Can I export my data?",
        a: "Yes. You can export insights, reports, and action plans anytime from your dashboard.",
      },
    ],
  },
];

export default function FAQ() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background">
        <div className="flex h-16 items-center px-4 md:px-6 justify-between">
          <Link href="/">
            <div className="cursor-pointer hover-elevate active-elevate-2 px-2 py-1 rounded-md flex items-center">
              <img src={logoImage} alt="GoalPilot" className="h-10 w-10 object-contain" />
              <span className="font-bold text-lg leading-tight translate-y-[4px] -ml-0.5">GoalPilot</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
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

          {/* Mobile Menu */}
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
                <Link href="/faq" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-faq">
                    FAQ
                  </Button>
                </Link>
                <Link href="/contact" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-contact">
                    Contact
                  </Button>
                </Link>
                <Link href="/partners" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-partners">
                    Partners
                  </Button>
                </Link>
                <div className="border-t my-2"></div>
                <Link href="/about-us" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-about">
                    About Us
                  </Button>
                </Link>
                <Link href="/terms" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-terms">
                    Terms & Conditions
                  </Button>
                </Link>
                <Link href="/privacy" onClick={() => setMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start" data-testid="link-privacy">
                    Data Security & Privacy
                  </Button>
                </Link>
                <div className="border-t my-2"></div>
                {!user && (
                  <>
                    <Link href="/auth">
                      <Button variant="outline" className="w-full justify-start" onClick={() => setMenuOpen(false)} data-testid="button-login-mobile">
                        Log In
                      </Button>
                    </Link>
                    <Link href="/auth">
                      <Button className="w-full justify-start" onClick={() => setMenuOpen(false)} data-testid="button-signup-mobile">
                        Sign Up
                      </Button>
                    </Link>
                  </>
                )}
                {user && (
                  <Link href="/app">
                    <Button className="w-full justify-start" onClick={() => setMenuOpen(false)} data-testid="button-dashboard-mobile">
                      Dashboard
                    </Button>
                  </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="w-full">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h1>
            <p className="text-lg text-muted-foreground">Find answers to common questions about GoalPilot</p>
          </div>
        </section>

        {/* FAQ Content */}
        <section className="py-12 md:py-24 px-4 md:px-6">
          <div className="max-w-2xl mx-auto space-y-12">
            {faqItems.map((category, catIdx) => (
              <div key={catIdx} className="space-y-4">
                <h2 className="text-2xl font-bold">{category.category}</h2>
                <div className="space-y-3">
                  {category.items.map((item, itemIdx) => {
                    const globalIdx = catIdx * 100 + itemIdx;
                    const isExpanded = expandedIndex === globalIdx;
                    return (
                      <button
                        key={itemIdx}
                        onClick={() => setExpandedIndex(isExpanded ? null : globalIdx)}
                        className="w-full text-left p-4 rounded-lg border hover:bg-muted transition-colors"
                        data-testid={`faq-item-${globalIdx}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-semibold pr-4">{item.q}</h3>
                          <ChevronDown
                            className={`h-5 w-5 flex-shrink-0 transition-transform ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                        {isExpanded && <p className="text-muted-foreground mt-3">{item.a}</p>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="bg-card p-6 rounded-lg text-center space-y-4 mt-12">
              <h3 className="text-xl font-semibold">Still have questions?</h3>
              <p className="text-muted-foreground">Can't find the answer you're looking for? Our support team is here to help.</p>
              <Link href="/contact">
                <Button data-testid="button-contact-support">Contact Support</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
