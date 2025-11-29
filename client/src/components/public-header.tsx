import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import logoImage from "@assets/generated_images/myclever_logo_light_pink_filled_brain.png";

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="flex h-16 items-center px-4 md:px-6 justify-between">
        <Link href="/">
          <div className="cursor-pointer hover-elevate active-elevate-2 px-2 py-1 rounded-md flex items-center gap-2">
            <img src={logoImage} alt="myclever AI" className="h-10 w-10 object-contain" />
            <span className="font-bold text-lg leading-tight">myclever AI</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-2">
          <Link href="/features">
            <Button variant="ghost" size="sm" data-testid="link-features-nav">
              Features
            </Button>
          </Link>
          <Link href="/pricing">
            <Button variant="ghost" size="sm" data-testid="link-pricing-nav">
              Pricing
            </Button>
          </Link>
          <Link href="/blog">
            <Button variant="ghost" size="sm" data-testid="link-blog-nav">
              Blog
            </Button>
          </Link>
          <Link href="/auth">
            <Button variant="outline" size="sm" data-testid="button-login-nav">
              Log In
            </Button>
          </Link>
          <Link href="/auth?signup=true">
            <Button size="sm" data-testid="button-signup-nav">
              Sign Up
            </Button>
          </Link>
        </div>

        {/* Mobile Menu */}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" aria-label="Open menu" data-testid="button-mobile-menu">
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
              <Link href="/blog" onClick={() => setMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start" data-testid="link-blog">
                  Blog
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
              <Link href="/auth" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" className="w-full justify-start" data-testid="button-login-mobile">
                  Log In
                </Button>
              </Link>
              <Link href="/auth?signup=true" onClick={() => setMenuOpen(false)}>
                <Button className="w-full justify-start" data-testid="button-signup-mobile">
                  Sign Up
                </Button>
              </Link>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
