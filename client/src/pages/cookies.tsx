import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cookie, Shield, BarChart3, Megaphone, Settings, ArrowLeft } from "lucide-react";
import { COOKIE_CATEGORIES } from "@/lib/cookie-consent";
import { useCookieConsent } from "@/hooks/use-cookie-consent";
import { CookieSettingsButton } from "@/components/cookie-consent";
import iconPath from "@assets/icon.png";

export default function CookiePolicy() {
  const { openPreferences } = useCookieConsent();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src={iconPath} alt="myclever AI" className="h-8 w-8" />
            <span className="font-semibold text-lg">myclever AI</span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </header>

      <main className="container py-12 max-w-4xl">
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Cookie className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold">Cookie Policy</h1>
            </div>
            <p className="text-muted-foreground">
              Last updated: {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>What are cookies?</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Cookies are small text files that are placed on your device when you visit a website. 
                They are widely used to make websites work more efficiently and to provide information 
                to website owners. Cookies can be "first-party" (set by us) or "third-party" (set by 
                other companies whose services we use).
              </p>
              <p>
                We use cookies and similar technologies to remember your preferences, understand how 
                you use our service, and improve your experience. Some cookies are essential for the 
                website to function, while others help us analyse usage or deliver relevant advertising.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Why we use cookies</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>We use cookies for the following purposes:</p>
              <ul>
                <li><strong>Authentication:</strong> To recognise you when you sign in and keep you logged in</li>
                <li><strong>Security:</strong> To support security features and detect malicious activity</li>
                <li><strong>Preferences:</strong> To remember your settings and preferences (like dark mode)</li>
                <li><strong>Analytics:</strong> To understand how visitors use our website so we can improve it</li>
                <li><strong>Advertising:</strong> To measure the effectiveness of our marketing campaigns</li>
              </ul>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Cookie Categories</h2>
            <p className="text-muted-foreground">
              We group our cookies into the following categories. Non-essential cookies are only set 
              after you give your consent.
            </p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Shield className="h-6 w-6 text-green-600" />
                  <div>
                    <CardTitle>{COOKIE_CATEGORIES.essential.name}</CardTitle>
                    <CardDescription>Always enabled</CardDescription>
                  </div>
                </div>
                <Badge variant="secondary">Required</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {COOKIE_CATEGORIES.essential.description}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium">Cookie</th>
                      <th className="text-left py-2 font-medium">Purpose</th>
                      <th className="text-left py-2 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COOKIE_CATEGORIES.essential.cookies.map((cookie) => (
                      <tr key={cookie.name} className="border-b last:border-0">
                        <td className="py-2 font-mono text-xs">{cookie.name}</td>
                        <td className="py-2 text-muted-foreground">{cookie.purpose}</td>
                        <td className="py-2 text-muted-foreground">{cookie.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BarChart3 className="h-6 w-6 text-blue-600" />
                  <div>
                    <CardTitle>{COOKIE_CATEGORIES.analytics.name}</CardTitle>
                    <CardDescription>Requires your consent</CardDescription>
                  </div>
                </div>
                <Badge variant="outline">Optional</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {COOKIE_CATEGORIES.analytics.description}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium">Cookie</th>
                      <th className="text-left py-2 font-medium">Purpose</th>
                      <th className="text-left py-2 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COOKIE_CATEGORIES.analytics.cookies.map((cookie) => (
                      <tr key={cookie.name} className="border-b last:border-0">
                        <td className="py-2 font-mono text-xs">{cookie.name}</td>
                        <td className="py-2 text-muted-foreground">{cookie.purpose}</td>
                        <td className="py-2 text-muted-foreground">{cookie.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Megaphone className="h-6 w-6 text-orange-600" />
                  <div>
                    <CardTitle>{COOKIE_CATEGORIES.marketing.name}</CardTitle>
                    <CardDescription>Requires your consent</CardDescription>
                  </div>
                </div>
                <Badge variant="outline">Optional</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {COOKIE_CATEGORIES.marketing.description}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium">Cookie</th>
                      <th className="text-left py-2 font-medium">Purpose</th>
                      <th className="text-left py-2 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COOKIE_CATEGORIES.marketing.cookies.map((cookie) => (
                      <tr key={cookie.name} className="border-b last:border-0">
                        <td className="py-2 font-mono text-xs">{cookie.name}</td>
                        <td className="py-2 text-muted-foreground">{cookie.purpose}</td>
                        <td className="py-2 text-muted-foreground">{cookie.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Third-party cookies</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Some cookies are placed by third-party services that appear on our pages. We use 
                services from the following third parties, which may set their own cookies:
              </p>
              <ul>
                <li><strong>Google</strong> - Analytics and advertising (Google Analytics, Google Ads)</li>
                <li><strong>Meta (Facebook)</strong> - Advertising measurement (Meta Pixel)</li>
                <li><strong>LinkedIn</strong> - Advertising measurement (LinkedIn Insight Tag)</li>
                <li><strong>Microsoft</strong> - Advertising measurement (Bing UET)</li>
                <li><strong>TikTok</strong> - Advertising measurement (TikTok Pixel)</li>
              </ul>
              <p>
                These third parties may combine information collected from our website with other 
                information they have independently collected. Their use of your information is 
                governed by their respective privacy policies.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Managing your cookie preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                You can change your cookie preferences at any time by clicking the button below. 
                Changes take effect immediately. If you reject marketing cookies, any tracking 
                scripts will be removed from the page.
              </p>
              <Button onClick={openPreferences} className="gap-2" data-testid="button-open-cookie-settings">
                <Settings className="h-4 w-4" />
                Manage Cookie Settings
              </Button>
              <div className="prose prose-sm dark:prose-invert max-w-none pt-4">
                <p>
                  You can also control cookies through your browser settings. Most browsers allow you to:
                </p>
                <ul>
                  <li>See what cookies are stored and delete them individually</li>
                  <li>Block third-party cookies</li>
                  <li>Block all cookies from specific sites</li>
                  <li>Block all cookies from being set</li>
                  <li>Delete all cookies when you close your browser</li>
                </ul>
                <p>
                  Please note that blocking all cookies may affect your experience on our website. 
                  Some features may not work correctly without essential cookies.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your rights</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                Non-essential cookies are only set after you provide your consent. You have the 
                right to:
              </p>
              <ul>
                <li>Refuse consent to non-essential cookies at any time</li>
                <li>Withdraw your consent at any time (this will not affect the lawfulness of processing before withdrawal)</li>
                <li>Access information about the cookies we use</li>
              </ul>
              <p>
                For more information about your data protection rights, please see our{" "}
                <Link href="/privacy" className="underline hover:text-foreground">
                  Privacy Policy
                </Link>.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact us</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>
                If you have any questions about our use of cookies, please contact us at{" "}
                <a href="mailto:privacy@myclever.ai" className="underline hover:text-foreground">
                  privacy@myclever.ai
                </a>.
              </p>
              <p>
                myclever AI Ltd<br />
                Registered in England and Wales
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="py-8 md:py-12 px-4 md:px-6 border-t">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs md:text-sm text-muted-foreground">
              © {new Date().getFullYear()} myclever AI Ltd. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
              <Link href="/privacy" className="text-muted-foreground hover:text-foreground">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-muted-foreground hover:text-foreground">
                Terms & Conditions
              </Link>
              <CookieSettingsButton />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
