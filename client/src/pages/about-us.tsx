import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Target, Zap, Shield, TrendingUp, Lightbulb, CheckCircle2 } from "lucide-react";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";
import { Logo } from "@/components/logo";
import { useLocale } from "@/hooks/use-locale";
import founderHeadshotUrl from "@assets/Gemini_Generated_Image_wiaw1lwiaw1lwiaw_1766507289502.png";

export default function AboutUs() {
  const { locale } = useLocale();
  const isAmerican = locale?.copy.spellingVariant === 'american';

  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="About myclever AI" 
        description="myclever AI helps small businesses make better decisions, faster, by turning connected business data into clear priorities and action plans."
        path="/about-us"
        keywords="myclever AI company, AI business software, small business priorities, UK business AI"
      />
      <PublicHeader />

      <main className="w-full">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-background border-b">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="relative max-w-5xl mx-auto p-4 md:p-8 py-16 md:py-24 text-center">
            <Badge variant="secondary" className="mb-6">
              About myclever AI
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              Your business,<br />
              <span className="text-primary">thinking as one.</span>
            </h1>
          </div>
        </section>

        {/* Why We Exist */}
        <section className="py-16 md:py-24 px-4 md:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="space-y-16">
              {/* Why */}
              <div className="space-y-6">
                <Badge variant="outline">Why we exist</Badge>
                <h2 className="text-2xl md:text-3xl font-bold">
                  Small businesses should not have to guess what to focus on next.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Most teams already have the answers in their finance, sales, marketing, and operations systems. 
                  The problem is the data is scattered and time is limited, so priorities get decided by gut instinct, 
                  noise, or whoever shouts loudest.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  myclever AI exists to turn that chaos into clarity.
                </p>
              </div>

              {/* Mission */}
              <div className="space-y-6">
                <Badge variant="outline">Our mission</Badge>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  To help small businesses make better decisions, faster, by turning connected business data 
                  into clear priorities and action plans.
                </p>
              </div>

              {/* Vision */}
              <div className="space-y-6">
                <Badge variant="outline">Our vision</Badge>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  A world where every small business runs with the clarity of a high-performing team, 
                  without needing analysts, complicated reports, or endless spreadsheets.
                </p>
              </div>

              {/* How It Works */}
              <div className="space-y-6">
                <Badge variant="outline">How it works</Badge>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  We connect the systems you already use and unify the signals into one view.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Then we rank what to do next based on impact, urgency, and confidence and show the evidence 
                  behind each recommendation so you can trust it.
                </p>
              </div>

              {/* What We Deliver */}
              <div className="space-y-6">
                <Badge variant="outline">What we deliver</Badge>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  A data-backed priority list and action plan each week, tied to your goals.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Not more reports. Clear next steps you can execute, with proof from your business data.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* What We Believe */}
        <section className="py-16 md:py-24 px-4 md:px-6 bg-card border-y">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-6">What we believe</Badge>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl bg-background border space-y-3">
                <div className="text-4xl font-bold text-primary">01</div>
                <h3 className="font-semibold text-lg">Clarity beats complexity</h3>
                <p className="text-sm text-muted-foreground">
                  Simple, actionable priorities are more valuable than complex reports.
                </p>
              </div>
              <div className="p-6 rounded-xl bg-background border space-y-3">
                <div className="text-4xl font-bold text-primary">02</div>
                <h3 className="font-semibold text-lg">Decisions matter more than reports</h3>
                <p className="text-sm text-muted-foreground">
                  What you do with the data matters more than how you display it.
                </p>
              </div>
              <div className="p-6 rounded-xl bg-background border space-y-3">
                <div className="text-4xl font-bold text-primary">03</div>
                <h3 className="font-semibold text-lg">Built for speed and focus</h3>
                <p className="text-sm text-muted-foreground">
                  Small businesses deserve tools built for speed and focus, not enterprise overhead.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Founder Section */}
        <section className="py-16 md:py-24 px-4 md:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-6">Meet the Founder</Badge>
              <h2 className="text-3xl md:text-4xl font-bold">Built by Someone Who Gets It</h2>
            </div>
            
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="grid md:grid-cols-5 gap-0">
                  <div className="md:col-span-2 bg-gradient-to-br from-primary/20 to-primary/5 p-8 flex items-center justify-center">
                    <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-background">
                      <img 
                        src={founderHeadshotUrl} 
                        alt="Rob McNair - Founder & CEO" 
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-3 p-8 space-y-4">
                    <div>
                      <h3 className="text-2xl font-bold">Rob McNair</h3>
                      <p className="text-primary font-medium">Founder & CEO</p>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      After years running businesses and watching teams struggle to decide what to focus on next, 
                      Rob built myclever AI to solve a problem he lived every day.
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      "The problem wasn't the data itself. It was turning scattered signals into clear priorities. 
                      I built myclever AI to give every small business that clarity."
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Badge variant="secondary">Serial Entrepreneur</Badge>
                      <Badge variant="secondary">SMB Advocate</Badge>
                      <Badge variant="secondary">AI Enthusiast</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Company Info */}
        <section className="py-16 md:py-24 px-4 md:px-6 bg-card border-y">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="outline" className="mb-6">Company</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-8">myclever AI Ltd</h2>
            
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <Card>
                <CardContent className="p-6 text-center">
                  <CheckCircle2 className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h4 className="font-semibold mb-1">UK Registered</h4>
                  <p className="text-sm text-muted-foreground">Companies House</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Shield className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h4 className="font-semibold mb-1">GDPR Compliant</h4>
                  <p className="text-sm text-muted-foreground">UK Data Protection</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Target className="h-8 w-8 text-primary mx-auto mb-3" />
                  <h4 className="font-semibold mb-1">London Based</h4>
                  <p className="text-sm text-muted-foreground">United Kingdom</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 md:py-24 px-4 md:px-6 bg-gradient-to-br from-primary/10 to-primary/5">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">Ready to stop guessing?</h2>
            <p className="text-xl text-muted-foreground">
              Join small businesses who've found clarity on what to focus on next.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/pricing">
                <Button size="lg" className="gap-2" data-testid="button-start-from-about">
                  Start Your Free Trial
                </Button>
              </Link>
              <Link href="/features">
                <Button size="lg" variant="outline" data-testid="button-features-from-about">
                  See How It Works
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t py-8 px-4 md:px-6">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Logo variant="wide" size="md" />
            </div>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} myclever AI Ltd
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
