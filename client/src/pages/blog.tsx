import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";

export default function Blog() {
  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="Blog & Resources" 
        description="Tips, insights, and strategies for small business growth. Learn how to use AI-powered insights to hit your business targets."
        path="/blog"
      />
      <PublicHeader />

      <main className="w-full">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Blog & Resources</h1>
            <p className="text-lg text-muted-foreground">Tips, insights, and strategies for small business growth</p>
          </div>
        </section>

        {/* Coming Soon */}
        <section className="py-24 md:py-32 px-4 md:px-6">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold">Coming Soon</h2>
              <p className="text-lg text-muted-foreground">
                We're working on valuable content to help you grow your business with AI-powered insights.
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-muted-foreground">Expected topics:</p>
              <ul className="text-left inline-block text-muted-foreground space-y-2">
                <li>• How to prioritize growth opportunities with AI</li>
                <li>• Real case studies from small business owners</li>
                <li>• Best practices for goal setting</li>
                <li>• Product updates and feature releases</li>
              </ul>
            </div>

            <Link href="/contact">
              <Button variant="outline" data-testid="button-request-notification">
                Request Notification
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
