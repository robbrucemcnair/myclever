import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Menu, Mail, MessageSquare, Phone } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";

export default function Contact() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitted(true);
        setFormData({ name: "", email: "", subject: "", message: "" });
        toast({
          title: "Message sent!",
          description: "Thanks for reaching out. We'll get back to you soon.",
        });
        setTimeout(() => setSubmitted(false), 3000);
      } else {
        toast({
          title: "Error",
          description: "Failed to send message. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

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
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Get in Touch</h1>
            <p className="text-lg text-muted-foreground">We're here to help. Reach out with any questions or feedback.</p>
          </div>
        </section>

        {/* Contact Options */}
        <section className="py-12 md:py-24 px-4 md:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card className="p-6 text-center hover-elevate">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4 mx-auto">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Email</h3>
                <p className="text-sm text-muted-foreground mb-4">hello@goalpilot.ai</p>
                <p className="text-xs text-muted-foreground">Typically reply within 24 hours</p>
              </Card>

              <Card className="p-6 text-center hover-elevate">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4 mx-auto">
                  <MessageSquare className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Live Chat</h3>
                <p className="text-sm text-muted-foreground mb-4">Available Mon-Fri 9am-5pm GMT</p>
                <p className="text-xs text-muted-foreground">Click the chat icon in your dashboard</p>
              </Card>

              <Card className="p-6 text-center hover-elevate">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4 mx-auto">
                  <Phone className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Sales</h3>
                <p className="text-sm text-muted-foreground mb-4">sales@goalpilot.ai</p>
                <p className="text-xs text-muted-foreground">For enterprise inquiries</p>
              </Card>
            </div>

            {/* Contact Form */}
            <Card className="p-6 md:p-8">
              <h2 className="text-2xl font-bold mb-6">Send us a message</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      data-testid="input-contact-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      data-testid="input-contact-email"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    placeholder="How can we help?"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    required
                    data-testid="input-contact-subject"
                  />
                </div>

                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    placeholder="Tell us more..."
                    className="min-h-32"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                    data-testid="textarea-contact-message"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full" data-testid="button-submit-contact" disabled={loading}>
                  {loading ? "Sending..." : "Send Message"}
                </Button>

                {submitted && (
                  <div className="p-4 rounded-lg bg-green-50 text-green-900 text-sm">
                    Thanks! We've received your message and will be in touch soon.
                  </div>
                )}
              </form>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
