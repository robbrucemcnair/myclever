import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";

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
        a: "You can start with a 14-day free trial. A payment method is required to start the trial, but you won't be charged until the trial ends. Cancel anytime.",
      },
      {
        q: "Which tools do you support today?",
        a: "We currently support Xero, QuickBooks, HubSpot, Mailchimp, Google Analytics 4, Shopify, Google Ads, Stripe, and GoCardless as fully working integrations. Sage, Pipedrive, PayPal, and others are coming soon.",
      },
    ],
  },
  {
    category: "How It Works",
    items: [
      {
        q: "How does the AI generate insights?",
        a: "Our AI connects to your business tools and analyses your data against your goals to identify the highest-impact opportunities and create prioritised action plans.",
      },
      {
        q: "How often do insights update?",
        a: "Insights update as your connected tools update. Core plan users receive weekly action plans. Pro and Scale users can generate on-demand action plans anytime.",
      },
      {
        q: "What happens if my data is missing or wrong?",
        a: "myclever AI works with the data available in your connected tools. If data is incomplete, insights may be limited. We recommend connecting multiple data sources for better results. You can always reconnect or update your tool connections.",
      },
    ],
  },
  {
    category: "Pricing & Billing",
    items: [
      {
        q: "What's included in each plan?",
        a: "Core: 3 tool connections, 1 active goal, 1 user seat, weekly action plans. Pro: 8 connections, 3 goals, 3 user seats, on-demand plans, 100% private data. Scale: 20 connections, 10 goals, 5 user seats, on-demand plans, team features, priority support, 100% private data.",
      },
      {
        q: "Can I cancel anytime?",
        a: "Yes. No lock-in, no cancellation fees. Cancel your subscription at any time from your settings. You'll retain access until the end of your billing period.",
      },
      {
        q: "Which countries do you support?",
        a: "myclever AI is available in the United Kingdom, United States, and Canada. Pricing is displayed in your local currency (GBP, USD, or CAD).",
      },
    ],
  },
  {
    category: "Data & Privacy",
    items: [
      {
        q: "Do you train AI models on my business data?",
        a: "Core plan data may be used in anonymised, aggregated form for benchmarking. Pro and Scale plans are 100% private - your data is never used for training or benchmarking.",
      },
      {
        q: "What data do you store and for how long?",
        a: "We store connection metadata and generated insights. Core plans retain 90 days of insight history. Pro and Scale plans retain full decision history. Raw data from your tools is processed but not permanently stored.",
      },
      {
        q: "Can I delete all my data?",
        a: "Yes. You can request complete data deletion at any time by contacting support@myclever.ai. We will remove all your data within 30 days as required by UK GDPR.",
      },
      {
        q: "Is my data secure?",
        a: "Yes. We use encryption for all data in transit and at rest. We implement access controls, audit logging, and follow security best practices. Pro and Scale plans include additional privacy guarantees.",
      },
    ],
  },
];

export default function FAQ() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="FAQ | myclever AI Questions Answered" 
        description="Find answers to common questions about myclever AI. Learn about setup, pricing, data privacy, integrations, and how AI action plans help your business."
        path="/faq"
        keywords="myclever AI FAQ, business AI questions, data privacy FAQ, action plans help"
      />
      <PublicHeader />

      <main className="w-full">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h1>
            <p className="text-lg text-muted-foreground">Find answers to common questions about myclever AI</p>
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
