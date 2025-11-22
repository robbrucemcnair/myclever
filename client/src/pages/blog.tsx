import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import logoImage from "@assets/myclever_home_logo 2_1763724784318.png";

export default function Blog() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background">
        <div className="flex h-16 items-center px-4 md:px-6 justify-between">
          <Link href="/">
            <div className="cursor-pointer hover-elevate active-elevate-2 px-2 py-1 rounded-md">
              <img src={logoImage} alt="myclever" className="h-8" />
            </div>
          </Link>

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
                <a href="/" className="px-4 py-2 text-sm hover:bg-muted rounded-md">Home</a>
                <a href="/pricing" className="px-4 py-2 text-sm hover:bg-muted rounded-md">Pricing</a>
                <a href="/faq" className="px-4 py-2 text-sm hover:bg-muted rounded-md">FAQ</a>
                <a href="/features" className="px-4 py-2 text-sm hover:bg-muted rounded-md">Features</a>
                <a href="/contact" className="px-4 py-2 text-sm hover:bg-muted rounded-md">Contact</a>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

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
