import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, ChevronDown } from "lucide-react";
import { ResponsiveLogo } from "@/components/logo";

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="flex h-16 items-center px-4 md:px-6 justify-between">
        <Link href="/">
          <div className="cursor-pointer hover-elevate active-elevate-2 px-2 py-1 rounded-md flex items-center">
            <ResponsiveLogo size="lg" />
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-1">
          <Link href="/pricing">
            <Button variant="ghost" size="sm" data-testid="link-pricing-nav">
              Pricing
            </Button>
          </Link>
          <Link href="/features">
            <Button variant="ghost" size="sm" data-testid="link-features-nav">
              Features
            </Button>
          </Link>
          <Link href="/faq">
            <Button variant="ghost" size="sm" data-testid="link-faq-nav">
              FAQ
            </Button>
          </Link>
          <Link href="/contact">
            <Button variant="ghost" size="sm" data-testid="link-contact-nav">
              Contact
            </Button>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1" data-testid="button-more-nav">
                More
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <Link href="/integrations">
                <DropdownMenuItem className="cursor-pointer" data-testid="link-integrations-nav">
                  Integrations
                </DropdownMenuItem>
              </Link>
              <Link href="/blog">
                <DropdownMenuItem className="cursor-pointer" data-testid="link-blog-nav">
                  Blog
                </DropdownMenuItem>
              </Link>
              <Link href="/about-us">
                <DropdownMenuItem className="cursor-pointer" data-testid="link-about-nav">
                  About Us
                </DropdownMenuItem>
              </Link>
              <DropdownMenuSeparator />
              <Link href="/terms">
                <DropdownMenuItem className="cursor-pointer" data-testid="link-terms-nav">
                  Terms & Conditions
                </DropdownMenuItem>
              </Link>
              <Link href="/privacy">
                <DropdownMenuItem className="cursor-pointer" data-testid="link-privacy-nav">
                  Data Security & Privacy
                </DropdownMenuItem>
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="w-px h-6 bg-border mx-2" />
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
              <Link href="/integrations" onClick={() => setMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start" data-testid="link-integrations">
                  Integrations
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
