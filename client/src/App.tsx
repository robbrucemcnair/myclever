import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { LocaleProvider } from "@/hooks/use-locale";
import { ProtectedRoute } from "@/lib/protected-route";
import { CookieConsent } from "@/components/cookie-consent";
import { CookieConsentProvider } from "@/hooks/use-cookie-consent";
import { PWAInstallPrompt } from "@/components/pwa-install-prompt";
import { initAllAnalytics } from "@/lib/analytics";
import { useAnalytics } from "@/hooks/use-analytics";
import NotFound from "@/pages/not-found";
import AdminLogin from "@/pages/admin-login";
import Landing from "@/pages/landing";
import Pricing from "@/pages/pricing";
import FAQ from "@/pages/faq";
import Contact from "@/pages/contact";
import Features from "@/pages/features";
import Blog from "@/pages/blog";
import BlogPost from "@/pages/blog-post";
import AboutUs from "@/pages/about-us";
import Integrations from "@/pages/integrations";
import Terms from "@/pages/terms";
import Privacy from "@/pages/privacy";
import Accessibility from "@/pages/accessibility";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import Goals from "@/pages/goals";
import Connections from "@/pages/connections";
import Insights from "@/pages/insights";
import BusinessType from "@/pages/business-type";
import Metrics from "@/pages/metrics";
import Settings from "@/pages/settings";
import AdminDashboard from "@/pages/admin";
import TrialOffer from "@/pages/trial-offer";
import VerifyEmail from "@/pages/verify-email";
import ChooseBilling from "@/pages/choose-billing";
import CookiePolicy from "@/pages/cookies";
import Focus from "@/pages/focus";
import OnboardingAssistant from "@/components/onboarding-assistant";

function ScrollToTop() {
  const [location] = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}

function Router() {
  useAnalytics();
  
  return (
    <>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/admin-login" component={AdminLogin} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/faq" component={FAQ} />
        <Route path="/contact" component={Contact} />
        <Route path="/features" component={Features} />
        <Route path="/blog" component={Blog} />
        <Route path="/blog/:slug" component={BlogPost} />
        <Route path="/about-us" component={AboutUs} />
        <Route path="/integrations" component={Integrations} />
        <Route path="/partners" component={Integrations} />
        <Route path="/terms" component={Terms} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/cookies" component={CookiePolicy} />
        <Route path="/accessibility" component={Accessibility} />
        <Route path="/auth" component={AuthPage} />
        <Route path="/verify-email" component={VerifyEmail} />
        <ProtectedRoute path="/choose-billing" component={ChooseBilling} />
        <ProtectedRoute path="/trial" component={TrialOffer} />
        <ProtectedRoute path="/app" component={Dashboard} />
        <ProtectedRoute path="/app/dashboard" component={Dashboard} />
        <ProtectedRoute path="/app/goals" component={Goals} />
        <ProtectedRoute path="/app/connections" component={Connections} />
        <ProtectedRoute path="/app/insights" component={Insights} />
        <ProtectedRoute path="/app/business-type" component={BusinessType} />
        <ProtectedRoute path="/app/metrics" component={Metrics} />
        <ProtectedRoute path="/app/settings" component={Settings} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/focus" component={Focus} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function OnboardingAssistantWrapper() {
  const { user } = useAuth();
  const [location] = useLocation();
  
  const isAppPage = location.startsWith("/app");
  
  if (!user || !isAppPage) {
    return null;
  }
  
  return <OnboardingAssistant />;
}

function App() {
  useEffect(() => {
    initAllAnalytics();
  }, []);
  
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="myclever-theme">
        <TooltipProvider>
          <LocaleProvider>
            <CookieConsentProvider>
              <AuthProvider>
                <Toaster />
                <Router />
                <OnboardingAssistantWrapper />
                <CookieConsent />
                <PWAInstallPrompt />
              </AuthProvider>
            </CookieConsentProvider>
          </LocaleProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
