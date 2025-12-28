import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { AlertTriangle, Users, DollarSign, TrendingUp, Activity, Target, Clock, ArrowUp, ArrowDown, Star, RotateCcw, LogOut, Shield, FileText, Plus, Edit, Trash2, Eye, EyeOff, Search, Save, X, Globe, Tag, Calendar, User, BarChart3, Check } from "lucide-react";
import { Logo } from "@/components/logo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { CmsManager } from "@/components/admin/cms-manager";

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  authorRole: string;
  featuredImage?: string;
  readingTime: number;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  status: "draft" | "published";
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface PageContent {
  id: number;
  pageSlug: string;
  sectionId: string;
  country: string | null;
  content: Record<string, any>;
  isActive: number;
  createdAt: string;
  updatedAt: string;
}

interface TrackingSettings {
  id: number;
  platform: string;
  trackingId: string | null;
  conversionLabels: Record<string, string>;
  isActive: number;
  createdAt: string;
  updatedAt: string;
}

interface TrackingPlatform {
  id: string;
  name: string;
  description: string;
  idPlaceholder: string;
  idLabel: string;
  conversionLabels?: { key: string; label: string; placeholder: string }[];
}

const TRACKING_PLATFORMS: TrackingPlatform[] = [
  {
    id: "ga4",
    name: "Google Analytics 4",
    description: "Track page views, user behaviour and custom events",
    idPlaceholder: "G-XXXXXXXXXX",
    idLabel: "Measurement ID",
  },
  {
    id: "google_ads",
    name: "Google Ads",
    description: "Track conversions from Google Ads campaigns",
    idPlaceholder: "AW-XXXXXXXXX",
    idLabel: "Conversion ID",
    conversionLabels: [
      { key: "signup", label: "Signup Label", placeholder: "XXXX-XXXXXXXXX" },
      { key: "trial", label: "Trial Start Label", placeholder: "XXXX-XXXXXXXXX" },
      { key: "purchase", label: "Purchase Label", placeholder: "XXXX-XXXXXXXXX" },
    ],
  },
  {
    id: "bing",
    name: "Microsoft Bing UET",
    description: "Track conversions from Microsoft/Bing Ads",
    idPlaceholder: "XXXXXXX",
    idLabel: "UET Tag ID",
  },
  {
    id: "meta",
    name: "Meta Pixel (Facebook/Instagram)",
    description: "Track conversions from Meta Ads (Facebook, Instagram)",
    idPlaceholder: "XXXXXXXXXXXXXXX",
    idLabel: "Pixel ID",
  },
  {
    id: "linkedin",
    name: "LinkedIn Insight Tag",
    description: "Track conversions from LinkedIn Ads campaigns",
    idPlaceholder: "XXXXXXX",
    idLabel: "Partner ID",
  },
  {
    id: "tiktok",
    name: "TikTok Pixel",
    description: "Track conversions from TikTok Ads campaigns",
    idPlaceholder: "XXXXXXXXXXXXXXXXXXXX",
    idLabel: "Pixel ID",
  },
];

// Page sections configuration - defines what can be edited on each page
interface SectionField {
  name: string;
  label: string;
  type: 'text' | 'richtext' | 'image' | 'url';
  placeholder?: string;
}

interface PageSection {
  id: string;
  name: string;
  fields: SectionField[];
}

// Default content for each page section - matches what's hardcoded in the actual pages
const DEFAULT_CONTENT: Record<string, Record<string, Record<string, string>>> = {
  landing: {
    hero: {
      title: "Your business, thinking as one.",
      subtitle: "We unify your data to reveal opportunities and risks.",
      ctaText: "Unlock Your Data",
      ctaLink: "/auth?signup=true",
      image: "",
    },
    features: {
      title: "What you get every week",
      subtitle: "See how businesses like yours find clarity with myclever AI",
      feature1Title: "E-Commerce Store",
      feature1Description: "Connected Shopify + Xero data. myclever AI identified pricing optimization opportunity = +£637/month in the first week.",
      feature2Title: "Digital Agency",
      feature2Description: "Unified CRM + project data. AI analysis found 12 at-risk clients worth £2,850/mo and provided retention playbooks.",
      feature3Title: "SaaS Platform",
      feature3Description: "Combined customer + billing data. myclever AI found 425 high-propensity users with exact messaging for each segment.",
    },
    howItWorks: {
      title: "How It Works",
      step1Title: "Connect your tools",
      step1Description: "Link your accounting, CRM, e-commerce, and other business tools in minutes.",
      step2Title: "Set your goals",
      step2Description: "Tell us what you want to achieve - grow revenue, reduce churn, improve efficiency.",
      step3Title: "Get AI insights",
      step3Description: "Receive prioritised action plans based on your actual business data.",
    },
    testimonials: {
      title: "What Our Users Say",
      testimonial1Quote: "myclever AI helped us identify £50k in missed opportunities we never knew existed.",
      testimonial1Author: "Sarah Chen",
      testimonial1Role: "CEO, TechStartup Ltd",
      testimonial2Quote: "Finally, all our data in one place with actionable insights. Game changer.",
      testimonial2Author: "James Wilson",
      testimonial2Role: "Founder, Digital Agency",
    },
    cta: {
      title: "Ready to stop guessing?",
      subtitle: "Get clarity on what to focus on next. Start free, upgrade whenever you're ready.",
      ctaText: "Start Free Trial",
      ctaLink: "/auth?signup=true",
    },
  },
  pricing: {
    header: {
      title: "Simple, Transparent Pricing",
      subtitle: "Choose the plan that fits your business. All plans include a 14-day free trial.",
    },
    corePlan: {
      name: "Core",
      price: "£11/month",
      description: "Perfect for small businesses getting started with AI insights.",
      feature1: "1 goal per month",
      feature2: "1 seat",
      feature3: "Unlimited tool connections",
      ctaText: "Start Free Trial",
    },
    proPlan: {
      name: "Pro",
      price: "£29/month",
      description: "For growing businesses that need more goals and private data.",
      feature1: "3 goals per month",
      feature2: "1 seat",
      feature3: "100% private data",
      ctaText: "Start Free Trial",
    },
    faq: {
      title: "Frequently Asked Questions",
      question1: "How does the 14-day free trial work?",
      answer1: "Start using myclever AI immediately with full access. No payment required until your trial ends.",
      question2: "Can I change plans later?",
      answer2: "Yes, you can upgrade or downgrade at any time. Changes take effect on your next billing cycle.",
      question3: "What happens to my data?",
      answer3: "Your data is encrypted and secure. Pro and Scale plans keep your data 100% private.",
    },
  },
  features: {
    hero: {
      title: "Features",
      subtitle: "Everything you need to unlock the full potential of your business data.",
    },
    mainFeatures: {
      title: "Key Features",
      feature1Title: "AI-Powered Insights",
      feature1Description: "Get actionable recommendations based on your actual business data, powered by advanced AI analysis.",
      feature2Title: "Unified Data View",
      feature2Description: "See all your business data in one place, from accounting to CRM to e-commerce.",
      feature3Title: "Priority Actions",
      feature3Description: "Receive prioritised action plans ranked by impact so you know exactly what to do next.",
    },
    integrations: {
      title: "Connect All Your Tools",
      subtitle: "Seamlessly integrate with the business tools you already use.",
      description: "myclever AI connects with your existing tools including Xero, Shopify, HubSpot, Mailchimp, and more. Your data stays secure and syncs automatically.",
    },
  },
  about: {
    hero: {
      title: "About myclever AI",
      subtitle: "We're on a mission to give small businesses clarity on what to focus on next.",
      image: "",
    },
    mission: {
      title: "Our Mission",
      content: "We believe every business should have access to the power of AI-driven priorities. myclever AI makes it simple to connect your tools, understand your data, and take action.",
    },
    team: {
      title: "Meet Our Team",
      member1Name: "Team Member",
      member1Role: "Founder & CEO",
      member1Bio: "Passionate about helping businesses succeed with AI.",
      member2Name: "",
      member2Role: "",
      member2Bio: "",
    },
    values: {
      title: "Our Values",
      value1Title: "Transparency",
      value1Description: "We believe in clear, honest communication with our customers and partners.",
      value2Title: "Innovation",
      value2Description: "We constantly push the boundaries of what's possible with AI and data-driven priorities.",
      value3Title: "Customer Success",
      value3Description: "Your success is our success. We're committed to helping you achieve your business goals.",
    },
  },
};

const PAGE_SECTIONS: Record<string, PageSection[]> = {
  landing: [
    { 
      id: "hero", 
      name: "Hero Section", 
      fields: [
        { name: "title", label: "Title", type: "text", placeholder: "Main headline" },
        { name: "subtitle", label: "Subtitle", type: "richtext", placeholder: "Supporting text with formatting..." },
        { name: "ctaText", label: "Button Text", type: "text", placeholder: "Get Started" },
        { name: "ctaLink", label: "Button Link", type: "url", placeholder: "/signup" },
        { name: "image", label: "Hero Image URL", type: "image", placeholder: "https://..." },
      ] 
    },
    { 
      id: "features", 
      name: "Features Section", 
      fields: [
        { name: "title", label: "Section Title", type: "text", placeholder: "Our Features" },
        { name: "subtitle", label: "Section Subtitle", type: "richtext", placeholder: "Brief description..." },
        { name: "feature1Title", label: "Feature 1 Title", type: "text", placeholder: "Feature name" },
        { name: "feature1Description", label: "Feature 1 Description", type: "richtext", placeholder: "Feature description..." },
        { name: "feature2Title", label: "Feature 2 Title", type: "text", placeholder: "Feature name" },
        { name: "feature2Description", label: "Feature 2 Description", type: "richtext", placeholder: "Feature description..." },
        { name: "feature3Title", label: "Feature 3 Title", type: "text", placeholder: "Feature name" },
        { name: "feature3Description", label: "Feature 3 Description", type: "richtext", placeholder: "Feature description..." },
      ] 
    },
    { 
      id: "howItWorks", 
      name: "How It Works", 
      fields: [
        { name: "title", label: "Section Title", type: "text", placeholder: "How It Works" },
        { name: "step1Title", label: "Step 1 Title", type: "text", placeholder: "Step name" },
        { name: "step1Description", label: "Step 1 Description", type: "richtext", placeholder: "Step details..." },
        { name: "step2Title", label: "Step 2 Title", type: "text", placeholder: "Step name" },
        { name: "step2Description", label: "Step 2 Description", type: "richtext", placeholder: "Step details..." },
        { name: "step3Title", label: "Step 3 Title", type: "text", placeholder: "Step name" },
        { name: "step3Description", label: "Step 3 Description", type: "richtext", placeholder: "Step details..." },
      ] 
    },
    { 
      id: "testimonials", 
      name: "Testimonials", 
      fields: [
        { name: "title", label: "Section Title", type: "text", placeholder: "What Our Users Say" },
        { name: "testimonial1Quote", label: "Testimonial 1 Quote", type: "richtext", placeholder: "Customer quote..." },
        { name: "testimonial1Author", label: "Testimonial 1 Author", type: "text", placeholder: "John Doe" },
        { name: "testimonial1Role", label: "Testimonial 1 Role", type: "text", placeholder: "CEO, Company" },
        { name: "testimonial2Quote", label: "Testimonial 2 Quote", type: "richtext", placeholder: "Customer quote..." },
        { name: "testimonial2Author", label: "Testimonial 2 Author", type: "text", placeholder: "Jane Smith" },
        { name: "testimonial2Role", label: "Testimonial 2 Role", type: "text", placeholder: "Founder, Startup" },
      ] 
    },
    { 
      id: "cta", 
      name: "CTA Section", 
      fields: [
        { name: "title", label: "Title", type: "text", placeholder: "Ready to Get Started?" },
        { name: "subtitle", label: "Subtitle", type: "richtext", placeholder: "Compelling call to action..." },
        { name: "ctaText", label: "Button Text", type: "text", placeholder: "Start Free Trial" },
        { name: "ctaLink", label: "Button Link", type: "url", placeholder: "/signup" },
      ] 
    },
  ],
  pricing: [
    { 
      id: "header", 
      name: "Page Header", 
      fields: [
        { name: "title", label: "Title", type: "text", placeholder: "Simple, Transparent Pricing" },
        { name: "subtitle", label: "Subtitle", type: "richtext", placeholder: "Pricing description..." },
      ] 
    },
    { 
      id: "corePlan", 
      name: "Core Plan", 
      fields: [
        { name: "name", label: "Plan Name", type: "text", placeholder: "Core" },
        { name: "price", label: "Price", type: "text", placeholder: "£9/month" },
        { name: "description", label: "Description", type: "richtext", placeholder: "Plan description..." },
        { name: "feature1", label: "Feature 1", type: "text", placeholder: "Feature benefit" },
        { name: "feature2", label: "Feature 2", type: "text", placeholder: "Feature benefit" },
        { name: "feature3", label: "Feature 3", type: "text", placeholder: "Feature benefit" },
        { name: "ctaText", label: "Button Text", type: "text", placeholder: "Get Started" },
      ] 
    },
    { 
      id: "proPlan", 
      name: "Pro Plan", 
      fields: [
        { name: "name", label: "Plan Name", type: "text", placeholder: "Pro" },
        { name: "price", label: "Price", type: "text", placeholder: "£29/month" },
        { name: "description", label: "Description", type: "richtext", placeholder: "Plan description..." },
        { name: "feature1", label: "Feature 1", type: "text", placeholder: "Feature benefit" },
        { name: "feature2", label: "Feature 2", type: "text", placeholder: "Feature benefit" },
        { name: "feature3", label: "Feature 3", type: "text", placeholder: "Feature benefit" },
        { name: "ctaText", label: "Button Text", type: "text", placeholder: "Get Started" },
      ] 
    },
    { 
      id: "faq", 
      name: "FAQ Section", 
      fields: [
        { name: "title", label: "Section Title", type: "text", placeholder: "Frequently Asked Questions" },
        { name: "question1", label: "Question 1", type: "text", placeholder: "Common question?" },
        { name: "answer1", label: "Answer 1", type: "richtext", placeholder: "Detailed answer..." },
        { name: "question2", label: "Question 2", type: "text", placeholder: "Common question?" },
        { name: "answer2", label: "Answer 2", type: "richtext", placeholder: "Detailed answer..." },
        { name: "question3", label: "Question 3", type: "text", placeholder: "Common question?" },
        { name: "answer3", label: "Answer 3", type: "richtext", placeholder: "Detailed answer..." },
      ] 
    },
  ],
  about: [
    { 
      id: "hero", 
      name: "Hero Section", 
      fields: [
        { name: "title", label: "Title", type: "text", placeholder: "About Us" },
        { name: "subtitle", label: "Subtitle", type: "richtext", placeholder: "Our story..." },
        { name: "image", label: "Hero Image URL", type: "image", placeholder: "https://..." },
      ] 
    },
    { 
      id: "mission", 
      name: "Mission Statement", 
      fields: [
        { name: "title", label: "Title", type: "text", placeholder: "Our Mission" },
        { name: "content", label: "Mission Content", type: "richtext", placeholder: "Your mission statement..." },
      ] 
    },
    { 
      id: "team", 
      name: "Team Section", 
      fields: [
        { name: "title", label: "Section Title", type: "text", placeholder: "Meet Our Team" },
        { name: "member1Name", label: "Member 1 Name", type: "text", placeholder: "Full Name" },
        { name: "member1Role", label: "Member 1 Role", type: "text", placeholder: "Job Title" },
        { name: "member1Bio", label: "Member 1 Bio", type: "richtext", placeholder: "Brief biography..." },
        { name: "member2Name", label: "Member 2 Name", type: "text", placeholder: "Full Name" },
        { name: "member2Role", label: "Member 2 Role", type: "text", placeholder: "Job Title" },
        { name: "member2Bio", label: "Member 2 Bio", type: "richtext", placeholder: "Brief biography..." },
      ] 
    },
    { 
      id: "values", 
      name: "Company Values", 
      fields: [
        { name: "title", label: "Section Title", type: "text", placeholder: "Our Values" },
        { name: "value1Title", label: "Value 1 Title", type: "text", placeholder: "Value name" },
        { name: "value1Description", label: "Value 1 Description", type: "richtext", placeholder: "Value description..." },
        { name: "value2Title", label: "Value 2 Title", type: "text", placeholder: "Value name" },
        { name: "value2Description", label: "Value 2 Description", type: "richtext", placeholder: "Value description..." },
        { name: "value3Title", label: "Value 3 Title", type: "text", placeholder: "Value name" },
        { name: "value3Description", label: "Value 3 Description", type: "richtext", placeholder: "Value description..." },
      ] 
    },
  ],
  features: [
    { 
      id: "hero", 
      name: "Hero Section", 
      fields: [
        { name: "title", label: "Title", type: "text", placeholder: "Features" },
        { name: "subtitle", label: "Subtitle", type: "richtext", placeholder: "Feature overview..." },
      ] 
    },
    { 
      id: "mainFeatures", 
      name: "Main Features", 
      fields: [
        { name: "title", label: "Section Title", type: "text", placeholder: "Key Features" },
        { name: "feature1Title", label: "Feature 1 Title", type: "text", placeholder: "Feature name" },
        { name: "feature1Description", label: "Feature 1 Description", type: "richtext", placeholder: "Feature description..." },
        { name: "feature2Title", label: "Feature 2 Title", type: "text", placeholder: "Feature name" },
        { name: "feature2Description", label: "Feature 2 Description", type: "richtext", placeholder: "Feature description..." },
        { name: "feature3Title", label: "Feature 3 Title", type: "text", placeholder: "Feature name" },
        { name: "feature3Description", label: "Feature 3 Description", type: "richtext", placeholder: "Feature description..." },
      ] 
    },
    { 
      id: "integrations", 
      name: "Integrations", 
      fields: [
        { name: "title", label: "Title", type: "text", placeholder: "Integrations" },
        { name: "subtitle", label: "Subtitle", type: "text", placeholder: "Connect your tools" },
        { name: "description", label: "Description", type: "richtext", placeholder: "Integration details..." },
      ] 
    },
  ],
};

const PAGES = [
  { slug: "landing", name: "Landing Page" },
  { slug: "pricing", name: "Pricing Page" },
  { slug: "about", name: "About Page" },
  { slug: "features", name: "Features Page" },
];

const CATEGORIES = [
  { id: 'growth-strategies', name: 'Growth Strategies' },
  { id: 'ai-insights', name: 'AI & Insights' },
  { id: 'case-studies', name: 'Case Studies' },
  { id: 'product-updates', name: 'Product Updates' },
  { id: 'small-business', name: 'Small Business' },
  { id: 'industry-guides', name: 'Industry Guides' },
];

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  // Blog CMS state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [blogSearchQuery, setBlogSearchQuery] = useState("");
  const [blogStatusFilter, setBlogStatusFilter] = useState<string>("all");
  
  // Blog form state
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    category: "",
    tags: "",
    author: "myclever AI Team",
    authorRole: "Content Team",
    featuredImage: "",
    metaTitle: "",
    metaDescription: "",
    metaKeywords: "",
    status: "draft" as "draft" | "published",
  });

  // Pages CMS state
  const [selectedPage, setSelectedPage] = useState<string>("landing");
  const [selectedCountry, setSelectedCountry] = useState<string>(""); // "" = Global/Default, "US" = USA, "GB" = UK, "CA" = Canada
  const [isPageEditorOpen, setIsPageEditorOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<{ pageSlug: string; sectionId: string; country?: string; existingId?: number } | null>(null);
  const [pageFormData, setPageFormData] = useState<Record<string, string>>({});
  
  const COUNTRIES = [
    { code: "", name: "Global (Default)" },
    { code: "GB", name: "United Kingdom" },
    { code: "US", name: "United States" },
    { code: "CA", name: "Canada" },
  ];
  
  // Tab navigation state
  const [activeTab, setActiveTab] = useState<string>("overview");
  const tabsRef = useRef<HTMLDivElement>(null);
  
  // Handle tab change with scroll
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    // Scroll to tabs section after a small delay to allow state update
    setTimeout(() => {
      tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  // Check if user is authenticated as admin
  const { data: adminSession } = useQuery<{ isAdmin: boolean; email: string | null }>({
    queryKey: ["/api/admin/session"],
  });

  useEffect(() => {
    if (adminSession === undefined) return; // Still loading
    if (!adminSession?.isAdmin) {
      navigate("/admin-login");
    }
  }, [adminSession, navigate]);

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/logout", {});
      return res.status === 200;
    },
    onSuccess: () => {
      toast({
        title: "Logged out",
        description: "You have been logged out successfully.",
      });
      navigate("/admin-login");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive",
      });
    },
  });
  const { data: overview } = useQuery({
    queryKey: ["/api/admin/overview"],
  });

  const { data: businessData } = useQuery<{ predictions?: Array<{ name: string; predicted: number; value: number }> }>({
    queryKey: ["/api/admin/businesses"],
  });

  const { data: npsData } = useQuery<{ overall?: { avg?: number } }>({
    queryKey: ["/api/admin/nps-scores"],
  });

  // Blog CMS queries
  const { data: blogPosts, isLoading: isBlogLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/admin/blog/posts"],
  });

  // Pages CMS queries
  const { data: pageContents, isLoading: isPagesLoading } = useQuery<PageContent[]>({
    queryKey: ["/api/admin/pages"],
  });

  // Tracking queries
  const { data: trackingSettings, isLoading: isTrackingLoading } = useQuery<TrackingSettings[]>({
    queryKey: ["/api/admin/tracking"],
  });

  // Tracking state
  const [trackingFormData, setTrackingFormData] = useState<Record<string, { trackingId: string; conversionLabels: Record<string, string>; isActive: boolean }>>({});

  // Initialize tracking form data when settings load - strip unknown conversion label keys
  const validLabelKeys = ['signup', 'trial', 'purchase', 'lead', 'contact', 'custom'];
  
  useEffect(() => {
    if (trackingSettings) {
      const formData: Record<string, { trackingId: string; conversionLabels: Record<string, string>; isActive: boolean }> = {};
      trackingSettings.forEach(setting => {
        // Only keep known conversion label keys
        const sanitizedLabels: Record<string, string> = {};
        if (setting.conversionLabels && typeof setting.conversionLabels === 'object') {
          for (const [key, value] of Object.entries(setting.conversionLabels)) {
            if (validLabelKeys.includes(key) && typeof value === 'string' && value.trim()) {
              sanitizedLabels[key] = value.trim();
            }
          }
        }
        formData[setting.platform] = {
          trackingId: setting.trackingId || "",
          conversionLabels: sanitizedLabels,
          isActive: setting.isActive === 1,
        };
      });
      setTrackingFormData(formData);
    }
  }, [trackingSettings]);

  // Tracking mutations
  const saveTrackingMutation = useMutation({
    mutationFn: async ({ platform, trackingId, conversionLabels, isActive }: { platform: string; trackingId: string; conversionLabels: Record<string, string>; isActive: boolean }) => {
      const res = await apiRequest("PUT", `/api/admin/tracking/${platform}`, {
        trackingId: trackingId || null,
        conversionLabels,
        isActive: isActive ? 1 : 0,
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save tracking settings");
      }
      return res.json();
    },
    onSuccess: async () => {
      toast({ title: "Success", description: "Tracking settings saved and analytics refreshed" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tracking"] });
      // Refresh analytics config so changes take effect immediately
      const { refreshAnalyticsConfig } = await import("@/lib/analytics");
      await refreshAnalyticsConfig();
    },
    onError: (error: any, variables) => {
      // Immediately reset the toggle if save failed - sync with server state
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tracking"] });
      toast({ title: "Error", description: error.message || "Failed to save tracking settings", variant: "destructive" });
    },
  });

  const handleTrackingChange = (platform: string, field: string, value: string | boolean) => {
    setTrackingFormData(prev => {
      const current = prev[platform] || { trackingId: "", conversionLabels: {}, isActive: false };
      return {
        ...prev,
        [platform]: {
          ...current,
          [field]: value,
        },
      };
    });
  };

  const handleConversionLabelChange = (platform: string, labelKey: string, value: string) => {
    setTrackingFormData(prev => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        trackingId: prev[platform]?.trackingId || "",
        isActive: prev[platform]?.isActive ?? false,
        conversionLabels: {
          ...(prev[platform]?.conversionLabels || {}),
          [labelKey]: value,
        },
      },
    }));
  };

  const saveTrackingSettings = (platform: string) => {
    const data = trackingFormData[platform];
    if (data) {
      // Client-side validation: can't activate without tracking ID
      if (data.isActive && !data.trackingId.trim()) {
        toast({ 
          title: "Validation Error", 
          description: "Please enter a tracking ID before activating tracking for this platform", 
          variant: "destructive" 
        });
        return;
      }
      saveTrackingMutation.mutate({
        platform,
        trackingId: data.trackingId,
        conversionLabels: data.conversionLabels,
        isActive: data.isActive,
      });
    }
  };

  // Blog mutations
  const createPostMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/admin/blog/posts", {
        ...data,
        tags: data.tags.split(",").map(t => t.trim()).filter(Boolean),
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Blog post created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
      resetForm();
      setIsEditorOpen(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to create post", variant: "destructive" });
    },
  });

  const updatePostMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      const res = await apiRequest("PATCH", `/api/admin/blog/posts/${id}`, {
        ...data,
        tags: data.tags.split(",").map(t => t.trim()).filter(Boolean),
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Blog post updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
      resetForm();
      setIsEditorOpen(false);
      setEditingPost(null);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update post", variant: "destructive" });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/blog/posts/${id}`, {});
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Blog post deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to delete post", variant: "destructive" });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/admin/blog/posts/${id}/toggle-publish`, {});
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Post status updated" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  // Page Content mutations
  const savePageContentMutation = useMutation({
    mutationFn: async ({ pageSlug, sectionId, country, content, existingId }: { pageSlug: string; sectionId: string; country?: string; content: Record<string, any>; existingId?: number }) => {
      if (existingId) {
        const res = await apiRequest("PATCH", `/api/admin/pages/${existingId}`, { content, country: country || null });
        return res.json();
      } else {
        const res = await apiRequest("POST", "/api/admin/pages", { pageSlug, sectionId, content, country: country || null, isActive: 1 });
        return res.json();
      }
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Page content saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pages"] });
      setIsPageEditorOpen(false);
      setEditingSection(null);
      setPageFormData({});
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to save content", variant: "destructive" });
    },
  });

  const deletePageContentMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/pages/${id}`, {});
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Page content deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pages"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to delete content", variant: "destructive" });
    },
  });

  // Page Content helper functions
  const openPageEditor = (pageSlug: string, sectionId: string, country?: string) => {
    // Find content for this specific country/global
    const targetContent = pageContents?.find(p => 
      p.pageSlug === pageSlug && 
      p.sectionId === sectionId && 
      p.country === (country || null)
    );
    
    // If editing a country-specific version and no content exists, look for global content to copy from
    const globalContent = country && !targetContent ? pageContents?.find(p => 
      p.pageSlug === pageSlug && 
      p.sectionId === sectionId && 
      p.country === null
    ) : null;
    
    // Get default content for this section
    const defaultContent = DEFAULT_CONTENT[pageSlug]?.[sectionId] || {};
    
    // Priority for form data: existing target content > global content > default
    const contentToEdit = targetContent?.content || globalContent?.content || defaultContent;
    
    // Only set existingId if we're editing existing content for THIS specific target (country or global)
    // When creating new localized content, existingId should be undefined to trigger POST
    setEditingSection({ pageSlug, sectionId, country, existingId: targetContent?.id });
    setPageFormData(contentToEdit as Record<string, string>);
    setIsPageEditorOpen(true);
  };

  const getSectionConfig = (pageSlug: string, sectionId: string) => {
    const sections = PAGE_SECTIONS[pageSlug as keyof typeof PAGE_SECTIONS] || [];
    return sections.find(s => s.id === sectionId);
  };

  const getPageContentForSection = (pageSlug: string, sectionId: string, country: string | null | undefined, activeOnly?: boolean) => {
    // When country is undefined, we want to look for global content (country === null)
    // When country is null, we explicitly want global content
    // When country is a string like "US", we want that specific country
    const targetCountry = country === undefined ? null : country;
    
    const matches = pageContents?.filter(p => 
      p.pageSlug === pageSlug && 
      p.sectionId === sectionId && 
      p.country === targetCountry
    ) || [];
    
    if (activeOnly) {
      return matches.find(p => p.isActive === 1);
    }
    
    // Prefer active content over inactive when not filtering
    const activeMatch = matches.find(p => p.isActive === 1);
    if (activeMatch) return activeMatch;
    
    return matches[0];
  };

  // Blog helper functions
  const resetForm = () => {
    setFormData({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      category: "",
      tags: "",
      author: "myclever AI Team",
      authorRole: "Content Team",
      featuredImage: "",
      metaTitle: "",
      metaDescription: "",
      metaKeywords: "",
      status: "draft",
    });
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const openCreateEditor = () => {
    resetForm();
    setEditingPost(null);
    setIsEditorOpen(true);
  };

  const openEditEditor = (post: BlogPost) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      tags: post.tags.join(", "),
      author: post.author,
      authorRole: post.authorRole,
      featuredImage: post.featuredImage || "",
      metaTitle: post.metaTitle || "",
      metaDescription: post.metaDescription || "",
      metaKeywords: post.metaKeywords || "",
      status: post.status,
    });
    setIsEditorOpen(true);
  };

  const handleSavePost = () => {
    if (editingPost) {
      updatePostMutation.mutate({ id: editingPost.id, data: formData });
    } else {
      createPostMutation.mutate(formData);
    }
  };

  const filteredBlogPosts = (blogPosts || []).filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(blogSearchQuery.toLowerCase()) ||
                          post.excerpt.toLowerCase().includes(blogSearchQuery.toLowerCase());
    const matchesStatus = blogStatusFilter === "all" || post.status === blogStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const COLORS = ["#ec4899", "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b"];
  const businessTypeChartData = businessData?.predictions || [
    { name: "Digital Agencies", predicted: 300, value: 30 },
    { name: "SaaS", predicted: 250, value: 25 },
    { name: "E-commerce", predicted: 200, value: 20 },
    { name: "Service Businesses", predicted: 150, value: 15 },
    { name: "Consulting", predicted: 100, value: 10 },
  ];
  const npsScore = npsData?.overall?.avg || 58;

  // Mini charts data
  const revenueGrowth = [
    { month: "Jan", value: 6400 },
    { month: "Feb", value: 7800 },
    { month: "Mar", value: 9200 },
    { month: "Apr", value: 10600 },
    { month: "May", value: 11400 },
    { month: "Jun", value: 12600 },
  ];

  const retentionTrend = [
    { month: "Jan", core: 68, pro: 78 },
    { month: "Feb", core: 70, pro: 80 },
    { month: "Mar", core: 72, pro: 82 },
    { month: "Apr", core: 73, pro: 83 },
    { month: "May", core: 74, pro: 84 },
    { month: "Jun", core: 75, pro: 85 },
  ];

  const npsTrend = [
    { month: "Jan", score: 42, respondents: 185 },
    { month: "Feb", score: 45, respondents: 198 },
    { month: "Mar", score: 48, respondents: 215 },
    { month: "Apr", score: 52, respondents: 225 },
    { month: "May", score: 55, respondents: 240 },
    { month: "Jun", score: 58, respondents: 268 },
  ];

  const winBackCustomers = [
    { name: "TechFlow Solutions", originalMRR: 29, discountPercent: 20, newMRR: 23.20, savings: 5.80, monthsSaved: 3 },
    { name: "Bright Analytics", originalMRR: 9, discountPercent: 15, newMRR: 7.65, savings: 1.35, monthsSaved: 4 },
    { name: "GrowthVentures Inc", originalMRR: 29, discountPercent: 25, newMRR: 21.75, savings: 7.25, monthsSaved: 6 },
  ];

  const customerReviews = [
    { name: "Sarah Chen", company: "TechFlow Solutions", rating: 5, review: "Transformed how we track ROI. The AI insights are spot-on.", verified: true },
    { name: "Marcus Rivera", company: "BrightHub Agency", rating: 4, review: "Great tool for understanding customer data patterns.", verified: true },
    { name: "Elena Kowalski", company: "E-shop Collective", rating: 5, review: "Best investment we made this year. Customer support is excellent.", verified: true },
    { name: "James Park", company: "SaaS Metrics", rating: 4, review: "Solid analytics platform. Could use more integrations.", verified: true },
  ];

  const riskCustomers = [
    { name: "TechStart Inc", plan: "Pro", risk: "Critical", mrr: 29, days: 18 },
    { name: "Creative Hub Co", plan: "Pro", risk: "High", mrr: 29, days: 12 },
    { name: "Digital Solutions Ltd", plan: "Core", risk: "Medium", mrr: 9, days: 8 },
  ];

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case "Critical": return "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-300 dark:border-red-800";
      case "High": return "bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-800";
      case "Medium": return "bg-yellow-100 dark:bg-yellow-950/40 text-yellow-700 dark:text-yellow-300 border-yellow-300 dark:border-yellow-800";
      default: return "bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-300 border-green-300 dark:border-green-800";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <div className="sticky top-0 z-50 border-b bg-background">
        <div className="flex items-center justify-between px-4 md:px-6 h-16">
          <div className="flex items-center gap-4">
            <Logo variant="wide" size="lg" />
            <div className="flex items-center gap-2 text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span className="text-sm font-medium">Admin</span>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="gap-2"
            data-testid="button-admin-logout"
          >
            <LogOut className="h-4 w-4" />
            {logoutMutation.isPending ? "Logging out..." : "Logout"}
          </Button>
        </div>
      </div>

      <div className="p-3 md:p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl md:text-4xl font-bold mb-1">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">Real-time platform metrics & business intelligence</p>
          </div>

          {/* CMS Quick Actions - Prominent Navigation */}
          <Card className="p-4 mb-6 border-2 border-primary/20 bg-primary/5">
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-5 h-5 text-primary" />
              <h2 className="font-semibold text-lg">Content Management</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={activeTab === "pages" ? "default" : "outline"}
                className="h-auto py-4 flex flex-col items-center gap-2"
                onClick={() => handleTabChange("pages")}
                data-testid="button-cms-pages"
              >
                <Globe className="w-6 h-6" />
                <span className="font-medium">Edit Pages</span>
                <span className="text-xs opacity-70">Landing, Pricing, About</span>
              </Button>
              <Button
                variant={activeTab === "blog" ? "default" : "outline"}
                className="h-auto py-4 flex flex-col items-center gap-2"
                onClick={() => handleTabChange("blog")}
                data-testid="button-cms-blog"
              >
                <FileText className="w-6 h-6" />
                <span className="font-medium">Blog Posts</span>
                <span className="text-xs opacity-70">Create & manage articles</span>
              </Button>
            </div>
          </Card>

        {/* Primary KPI Cards - Hero Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Revenue */}
          <Card className="p-6 hover-elevate">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Monthly Revenue</p>
                <p className="text-3xl font-bold text-green-600 mt-2">£12.6k</p>
              </div>
              <DollarSign className="w-10 h-10 text-green-600/20" />
            </div>
            <div className="flex items-center gap-1 text-xs">
              <ArrowUp className="w-3 h-3 text-green-600" />
              <span className="text-green-600 font-medium">+18% vs last month</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">600 Core (£5.4k) + 250 Pro (£7.25k)</p>
          </Card>

          {/* Projected Revenue */}
          <Card className="p-6 hover-elevate">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Projected 12mo</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">£170k</p>
              </div>
              <TrendingUp className="w-10 h-10 text-blue-600/20" />
            </div>
            <div className="flex items-center gap-1 text-xs">
              <ArrowUp className="w-3 h-3 text-blue-600" />
              <span className="text-blue-600 font-medium">+94% YoY growth</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Incl. 102 trial conversions (68% × 150)</p>
          </Card>

          {/* Total Users */}
          <Card className="p-6 hover-elevate">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Total Users</p>
                <p className="text-3xl font-bold mt-2">1,000</p>
              </div>
              <Users className="w-10 h-10 text-primary/20" />
            </div>
            <div className="flex items-center gap-3 text-xs mt-4">
              <div>
                <span className="text-blue-600 font-medium">600 Core</span>
                <p className="text-muted-foreground">60%</p>
              </div>
              <div>
                <span className="text-purple-600 font-medium">250 Pro</span>
                <p className="text-muted-foreground">25%</p>
              </div>
              <div>
                <span className="text-yellow-600 font-medium">150 Trial</span>
                <p className="text-muted-foreground">15%</p>
              </div>
            </div>
          </Card>

          {/* Retention Rate */}
          <Card className="p-6 hover-elevate">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Avg Retention</p>
                <p className="text-3xl font-bold mt-2">78%</p>
              </div>
              <Activity className="w-10 h-10 text-purple-600/20" />
            </div>
            <div className="flex items-center gap-1 text-xs">
              <ArrowUp className="w-3 h-3 text-green-600" />
              <span className="text-green-600 font-medium">+10% improvement YoY</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Weighted avg: Core 75% • Pro 85%</p>
          </Card>
        </div>

        {/* Risk Alert Banner - Highest Priority */}
        <Card className="p-6 mb-8 border-l-4 border-red-500 bg-red-50 dark:bg-red-950/20">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">Immediate Action Required</h3>
              <p className="text-sm text-red-800 dark:text-red-200 mb-3">
                18 high-risk customers (£342/mo MRR at risk) + 35 medium-risk customers (£243/mo). Total potential loss: £585/month.
              </p>
              <button className="text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400">View at-risk list ↓</button>
            </div>
          </div>
        </Card>

        {/* Main Content Tabs */}
        <div ref={tabsRef} className="scroll-mt-20">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Mobile-friendly scrollable tabs */}
          <div className="overflow-x-auto -mx-4 px-4 pb-2 md:mx-0 md:px-0">
            <TabsList className="inline-flex w-max md:grid md:w-full md:grid-cols-7 gap-1">
              <TabsTrigger value="overview" className="px-4 py-2 whitespace-nowrap">
                <Activity className="w-4 h-4 mr-2 md:hidden" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="cohorts" className="px-4 py-2 whitespace-nowrap">
                <Users className="w-4 h-4 mr-2 md:hidden" />
                Cohorts
              </TabsTrigger>
              <TabsTrigger value="predictions" className="px-4 py-2 whitespace-nowrap">
                <TrendingUp className="w-4 h-4 mr-2 md:hidden" />
                Forecasts
              </TabsTrigger>
              <TabsTrigger value="blog" data-testid="tab-blog-cms" className="px-4 py-2 whitespace-nowrap">
                <FileText className="w-4 h-4 mr-2 md:hidden" />
                Blog CMS
              </TabsTrigger>
              <TabsTrigger value="cms" data-testid="tab-full-cms" className="px-4 py-2 whitespace-nowrap">
                <Globe className="w-4 h-4 mr-2 md:hidden" />
                Full CMS
              </TabsTrigger>
              <TabsTrigger value="pages" data-testid="tab-pages-cms" className="px-4 py-2 whitespace-nowrap">
                <Globe className="w-4 h-4 mr-2 md:hidden" />
                Pages CMS
              </TabsTrigger>
              <TabsTrigger value="tracking" data-testid="tab-tracking" className="px-4 py-2 whitespace-nowrap">
                <BarChart3 className="w-4 h-4 mr-2 md:hidden" />
                Tracking
              </TabsTrigger>
            </TabsList>
          </div>
          
          {/* Mobile hint for scrolling */}
          <p className="text-xs text-muted-foreground text-center md:hidden -mt-4">
            Swipe to see all sections
          </p>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Win-Back Customers - Revenue Recovery */}
            <Card className="p-6 border-l-4 border-green-500">
              <div className="flex items-center gap-2 mb-4">
                <RotateCcw className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-lg">Saved Customers (Win-Back)</h3>
              </div>
              <div className="overflow-x-auto -mx-6 px-6">
                <table className="w-full text-sm min-w-[600px]">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-2 font-semibold whitespace-nowrap">Customer</th>
                      <th className="text-left py-2 px-2 font-semibold whitespace-nowrap">Original MRR</th>
                      <th className="text-left py-2 px-2 font-semibold whitespace-nowrap">Discount</th>
                      <th className="text-left py-2 px-2 font-semibold whitespace-nowrap">Recovered MRR</th>
                      <th className="text-left py-2 px-2 font-semibold whitespace-nowrap">Savings</th>
                      <th className="text-left py-2 px-2 font-semibold whitespace-nowrap">Lock-in</th>
                    </tr>
                  </thead>
                  <tbody>
                    {winBackCustomers.map((customer, idx) => (
                      <tr key={idx} className="border-b hover:bg-muted/50">
                        <td className="py-2 px-2 font-medium whitespace-nowrap">{customer.name}</td>
                        <td className="py-2 px-2 text-red-600 line-through whitespace-nowrap">£{customer.originalMRR.toFixed(2)}</td>
                        <td className="py-2 px-2 text-yellow-600 font-medium">{customer.discountPercent}%</td>
                        <td className="py-2 px-2 text-green-600 font-bold whitespace-nowrap">£{customer.newMRR.toFixed(2)}</td>
                        <td className="py-2 px-2 text-sm text-muted-foreground whitespace-nowrap">-£{customer.savings.toFixed(2)}</td>
                        <td className="py-2 px-2 text-xs font-medium whitespace-nowrap">{customer.monthsSaved} mo</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t">
                <div>
                  <p className="text-xs text-muted-foreground">Total Recovered MRR</p>
                  <p className="text-xl sm:text-2xl font-bold text-green-600">£52.60</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Monthly Discount</p>
                  <p className="text-xl sm:text-2xl font-bold text-yellow-600">-£14.40</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Net Recovery</p>
                  <p className="text-xl sm:text-2xl font-bold">£38.20/mo</p>
                </div>
              </div>
            </Card>

            {/* Revenue & Retention Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-semibold mb-4 text-lg">Monthly Revenue Trend</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={revenueGrowth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--muted-foreground)" />
                    <XAxis dataKey="month" stroke="var(--muted-foreground)" />
                    <YAxis stroke="var(--muted-foreground)" />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4 text-lg">NPS Score Trend (Monthly)</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={npsTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--muted-foreground)" />
                    <XAxis dataKey="month" stroke="var(--muted-foreground)" />
                    <YAxis stroke="var(--muted-foreground)" domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2} name="NPS Score" />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Retention & Customer Reviews */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-semibold mb-4 text-lg">Retention Rate Trend</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-3 h-3 bg-blue-500 rounded-sm"></div>
                        <p className="text-sm font-semibold">Core Retention</p>
                      </div>
                      <p className="text-2xl font-bold text-blue-600">75%</p>
                      <p className="text-xs text-muted-foreground mt-1">% of Core users retained monthly</p>
                    </div>
                    <div className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-lg border border-purple-200 dark:border-purple-800">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-3 h-3 bg-purple-500 rounded-sm"></div>
                        <p className="text-sm font-semibold">Pro Retention</p>
                      </div>
                      <p className="text-2xl font-bold text-purple-600">85%</p>
                      <p className="text-xs text-muted-foreground mt-1">% of Pro users retained monthly</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={retentionTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--muted-foreground)" />
                      <XAxis dataKey="month" stroke="var(--muted-foreground)" />
                      <YAxis stroke="var(--muted-foreground)" label={{ value: "Retention %", angle: -90, position: "insideLeft" }} />
                      <Tooltip formatter={(value) => `${value}%`} />
                      <Legend />
                      <Bar dataKey="core" fill="#3b82f6" name="Core %" />
                      <Bar dataKey="pro" fill="#8b5cf6" name="Pro %" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-yellow-500" />
                  <h3 className="font-semibold text-lg">Customer Reviews (Recent)</h3>
                </div>
                <div className="space-y-3">
                  {customerReviews.map((review, idx) => (
                    <div key={idx} className="p-3 bg-muted rounded border border-muted-foreground/10">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <p className="text-sm font-semibold">{review.name}</p>
                          <p className="text-xs text-muted-foreground">{review.company}</p>
                        </div>
                        <div className="flex gap-1">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground italic">"{review.review}"</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t">
                  <p className="text-xs text-muted-foreground">Avg Rating: <span className="font-bold text-sm">4.5/5</span> • 268 verified reviews</p>
                </div>
              </Card>
            </div>

            {/* Segment & Business Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-semibold mb-4 text-lg">Customer Segments</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-sm">Core Plan</span>
                      <span className="text-blue-600 font-bold">£648k LTV</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: "60%" }} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">600 users • £9/mo • Avg £1.08k LTV • 10mo tenure</p>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-sm">Pro Plan</span>
                      <span className="text-purple-600 font-bold">£870k LTV</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-purple-600 h-2 rounded-full" style={{ width: "25%" }} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">250 users • £29/mo • Avg £3.48k LTV • 12mo tenure</p>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-sm">Trial Users</span>
                      <span className="text-yellow-600 font-bold">£522k potential</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-yellow-600 h-2 rounded-full" style={{ width: "15%" }} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">150 users • 14-day free trial • Converting to paid</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4 text-lg">Top Business Types</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                  {businessTypeChartData.map((item: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-lg border-2 hover-elevate cursor-pointer" style={{ borderColor: COLORS[idx], backgroundColor: `${COLORS[idx]}10` }}>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx] }}></div>
                        <p className="font-semibold text-sm">{item.name}</p>
                      </div>
                      <p className="text-2xl font-bold">{item.predicted}</p>
                      <p className="text-xs text-muted-foreground mt-1">users</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Key Metrics Grid */}
            <Card className="p-6">
              <h3 className="font-semibold mb-6 text-lg">Core Metrics</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="p-4 bg-muted rounded">
                  <p className="text-xs text-muted-foreground mb-1">Trial → Paid</p>
                  <p className="text-2xl font-bold">68%</p>
                  <p className="text-xs text-muted-foreground mt-2">Convert within 14 days</p>
                </div>
                <div className="p-4 bg-muted rounded">
                  <p className="text-xs text-muted-foreground mb-1">Overall Churn Rate</p>
                  <p className="text-2xl font-bold">7%</p>
                  <p className="text-xs text-green-600 mt-2">↓ Improving trend</p>
                </div>
                <div className="p-4 bg-muted rounded">
                  <p className="text-xs text-muted-foreground mb-1">LTV/CAC Ratio</p>
                  <p className="text-2xl font-bold">14.2x</p>
                  <p className="text-xs text-muted-foreground mt-2">Healthy unit economics</p>
                </div>
                <div className="p-4 bg-muted rounded">
                  <p className="text-xs text-muted-foreground mb-1">NPS Score</p>
                  <p className="text-2xl font-bold">{Math.round(npsScore)}</p>
                  <p className="text-xs text-muted-foreground mt-2">Customer satisfaction</p>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Cohort Analysis Tab */}
          <TabsContent value="cohorts">
            <Card className="p-6">
              <h3 className="font-semibold mb-4 text-lg">Cohort Performance by Business Type</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-2 font-semibold">Business Type</th>
                      <th className="text-left py-3 px-2 font-semibold">Users</th>
                      <th className="text-left py-3 px-2 font-semibold">Paid %</th>
                      <th className="text-left py-3 px-2 font-semibold">Avg LTV</th>
                      <th className="text-left py-3 px-2 font-semibold">Health</th>
                      <th className="text-left py-3 px-2 font-semibold">Churn</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: "Consulting", users: 100, paid: 60, ltv: "£8,200", health: 95, churn: "4%" },
                      { name: "Digital Agencies", users: 300, paid: 45, ltv: "£7,200", health: 92, churn: "8%" },
                      { name: "SaaS", users: 250, paid: 40, ltv: "£6,800", health: 88, churn: "12%" },
                      { name: "E-commerce", users: 200, paid: 30, ltv: "£5,400", health: 82, churn: "18%" },
                      { name: "Service Business", users: 150, paid: 25, ltv: "£5,100", health: 78, churn: "24%" },
                    ].map((row, idx) => (
                      <tr key={idx} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-2 font-medium">{row.name}</td>
                        <td className="py-3 px-2">{row.users}</td>
                        <td className="py-3 px-2 text-green-600 font-medium">{row.paid}%</td>
                        <td className="py-3 px-2 font-semibold">{row.ltv}</td>
                        <td className="py-3 px-2"><span className="text-xs font-semibold">{row.health}/100</span></td>
                        <td className="py-3 px-2 text-red-600 font-medium">{row.churn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          {/* Forecasts Tab */}
          <TabsContent value="predictions" className="space-y-6">
            {/* At-Risk Customers - Top Priority */}
            <Card className="p-6 border-l-4 border-orange-500">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <h3 className="font-semibold text-lg">High-Risk Customers (Intervention Required)</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-2 font-semibold">Customer</th>
                      <th className="text-left py-2 px-2 font-semibold">Plan</th>
                      <th className="text-left py-2 px-2 font-semibold">Risk Level</th>
                      <th className="text-left py-2 px-2 font-semibold">MRR at Risk</th>
                      <th className="text-left py-2 px-2 font-semibold">Last Active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riskCustomers.map((customer, idx) => (
                      <tr key={idx} className="border-b hover:bg-muted/50">
                        <td className="py-2 px-2 font-medium">{customer.name}</td>
                        <td className="py-2 px-2 text-sm">{customer.plan}</td>
                        <td className="py-2 px-2">
                          <span className={`inline-block px-2.5 py-1 rounded text-xs font-semibold border ${getRiskColor(customer.risk)}`}>
                            {customer.risk}
                          </span>
                        </td>
                        <td className="py-2 px-2 font-bold text-red-600">£{customer.mrr}</td>
                        <td className="py-2 px-2 text-muted-foreground text-xs">{customer.days}d ago</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Forecast Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-semibold">New Customer Forecast</h4>
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Projected New Users</p>
                    <p className="text-2xl font-bold text-green-600">425</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Expected Conversions</p>
                    <p className="text-xl font-bold">149 paid</p>
                  </div>
                  <div className="pt-3 border-t">
                    <p className="text-xs text-green-600 font-medium">Est. New MRR: £4,350</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-semibold">Cancellation Risk</h4>
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">High Risk Customers</p>
                    <p className="text-2xl font-bold text-red-600">28</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Medium Risk Customers</p>
                    <p className="text-xl font-bold text-yellow-600">52</p>
                  </div>
                  <div className="pt-3 border-t">
                    <p className="text-xs text-red-600 font-medium">Risk Score: 8.2/10</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-semibold">Upsell Potential</h4>
                  <Target className="w-5 h-5 text-purple-600" />
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Pro → Growth Rate</p>
                    <p className="text-2xl font-bold text-purple-600">18%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Projected Upsells</p>
                    <p className="text-xl font-bold">63 users</p>
                  </div>
                  <div className="pt-3 border-t">
                    <p className="text-xs text-purple-600 font-medium">ARR Potential: £29.5k</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* 12-Month Projections */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4 text-lg">12-Month Growth Projections</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded border border-blue-200 dark:border-blue-900/50">
                  <p className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-3">Retention Prediction</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Paid Retention:</span>
                      <span className="font-bold">72%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Free Retention:</span>
                      <span className="font-bold">28%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Blended:</span>
                      <span className="font-bold text-blue-600">45%</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded border border-green-200 dark:border-green-900/50">
                  <p className="text-sm font-semibold text-green-900 dark:text-green-100 mb-3">Revenue Projection</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Projected Users:</span>
                      <span className="font-bold">1,850</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Projected MRR:</span>
                      <span className="font-bold text-green-600">£56.5k</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Annual Revenue:</span>
                      <span className="font-bold text-green-600">£678k</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-purple-50 dark:bg-purple-950/20 rounded border border-purple-200 dark:border-purple-900/50">
                  <p className="text-sm font-semibold text-purple-900 dark:text-purple-100 mb-3">Health Metrics</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Paid Churn:</span>
                      <span className="font-bold text-green-600">9%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>LTV/CAC Ratio:</span>
                      <span className="font-bold">12.4x</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Growth Rate:</span>
                      <span className="font-bold text-green-600">+86%</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Blog CMS Tab */}
          <TabsContent value="blog" className="space-y-6">
            {/* Blog Editor Dialog */}
            <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    {editingPost ? "Edit Blog Post" : "Create New Blog Post"}
                  </DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6 py-4">
                  {/* Basic Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        placeholder="Enter post title"
                        value={formData.title}
                        onChange={(e) => {
                          setFormData(prev => ({
                            ...prev,
                            title: e.target.value,
                            slug: prev.slug || generateSlug(e.target.value),
                            metaTitle: prev.metaTitle || e.target.value,
                          }));
                        }}
                        data-testid="input-blog-title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="slug">URL Slug *</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">/blog/</span>
                        <Input
                          id="slug"
                          placeholder="url-friendly-slug"
                          value={formData.slug}
                          onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                          data-testid="input-blog-slug"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="excerpt">Excerpt *</Label>
                    <Textarea
                      id="excerpt"
                      placeholder="Brief summary of the post (shown in previews)"
                      rows={2}
                      value={formData.excerpt}
                      onChange={(e) => {
                        setFormData(prev => ({
                          ...prev,
                          excerpt: e.target.value,
                          metaDescription: prev.metaDescription || e.target.value,
                        }));
                      }}
                      data-testid="input-blog-excerpt"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="content">Content *</Label>
                    <Textarea
                      id="content"
                      placeholder="Write your blog post content here... (supports Markdown)"
                      rows={12}
                      value={formData.content}
                      onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                      className="font-mono text-sm"
                      data-testid="input-blog-content"
                    />
                  </div>

                  <Separator />

                  {/* Categorization */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select 
                        value={formData.category} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger data-testid="select-blog-category">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tags">Tags</Label>
                      <Input
                        id="tags"
                        placeholder="tag1, tag2, tag3 (comma separated)"
                        value={formData.tags}
                        onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                        data-testid="input-blog-tags"
                      />
                    </div>
                  </div>

                  {/* Author */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="author">Author</Label>
                      <Input
                        id="author"
                        placeholder="Author name"
                        value={formData.author}
                        onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
                        data-testid="input-blog-author"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="authorRole">Author Role</Label>
                      <Input
                        id="authorRole"
                        placeholder="e.g. Content Team"
                        value={formData.authorRole}
                        onChange={(e) => setFormData(prev => ({ ...prev, authorRole: e.target.value }))}
                        data-testid="input-blog-author-role"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="featuredImage">Featured Image URL</Label>
                    <Input
                      id="featuredImage"
                      placeholder="https://example.com/image.jpg"
                      value={formData.featuredImage}
                      onChange={(e) => setFormData(prev => ({ ...prev, featuredImage: e.target.value }))}
                      data-testid="input-blog-featured-image"
                    />
                  </div>

                  <Separator />

                  {/* SEO Section */}
                  <div className="space-y-4">
                    <h4 className="font-semibold flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      SEO Settings
                    </h4>
                    
                    <div className="space-y-2">
                      <Label htmlFor="metaTitle">Meta Title</Label>
                      <Input
                        id="metaTitle"
                        placeholder="SEO title (defaults to post title)"
                        value={formData.metaTitle}
                        onChange={(e) => setFormData(prev => ({ ...prev, metaTitle: e.target.value }))}
                        data-testid="input-blog-meta-title"
                      />
                      <p className="text-xs text-muted-foreground">
                        {formData.metaTitle.length}/60 characters (recommended max)
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="metaDescription">Meta Description</Label>
                      <Textarea
                        id="metaDescription"
                        placeholder="SEO description (defaults to excerpt)"
                        rows={2}
                        value={formData.metaDescription}
                        onChange={(e) => setFormData(prev => ({ ...prev, metaDescription: e.target.value }))}
                        data-testid="input-blog-meta-description"
                      />
                      <p className="text-xs text-muted-foreground">
                        {formData.metaDescription.length}/160 characters (recommended max)
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="metaKeywords">Meta Keywords</Label>
                      <Input
                        id="metaKeywords"
                        placeholder="keyword1, keyword2, keyword3"
                        value={formData.metaKeywords}
                        onChange={(e) => setFormData(prev => ({ ...prev, metaKeywords: e.target.value }))}
                        data-testid="input-blog-meta-keywords"
                      />
                    </div>

                    {/* SEO Preview */}
                    <Card className="p-4 bg-muted/30">
                      <p className="text-xs text-muted-foreground mb-2">Google Search Preview:</p>
                      <div className="space-y-1">
                        <p className="text-blue-600 text-lg hover:underline cursor-pointer">
                          {formData.metaTitle || formData.title || "Your Page Title"}
                        </p>
                        <p className="text-green-700 text-sm">
                          myclever.ai/blog/{formData.slug || "your-url-slug"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formData.metaDescription || formData.excerpt || "Your page description will appear here..."}
                        </p>
                      </div>
                    </Card>
                  </div>

                  <Separator />

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="status">Status</Label>
                      <Select 
                        value={formData.status} 
                        onValueChange={(value: "draft" | "published") => setFormData(prev => ({ ...prev, status: value }))}
                      >
                        <SelectTrigger className="w-32" data-testid="select-blog-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="published">Published</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => setIsEditorOpen(false)}
                        data-testid="button-blog-cancel"
                      >
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleSavePost}
                        disabled={createPostMutation.isPending || updatePostMutation.isPending || !formData.title || !formData.slug || !formData.excerpt || !formData.content || !formData.category}
                        data-testid="button-blog-save"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {createPostMutation.isPending || updatePostMutation.isPending ? "Saving..." : "Save Post"}
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Blog CMS Header */}
            <Card className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Blog Content Management
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Create, edit, and manage blog posts with full SEO controls
                  </p>
                </div>
                <Button onClick={openCreateEditor} data-testid="button-create-post">
                  <Plus className="h-4 w-4 mr-2" />
                  New Post
                </Button>
              </div>
            </Card>

            {/* Filters */}
            <Card className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search posts..."
                    className="pl-10"
                    value={blogSearchQuery}
                    onChange={(e) => setBlogSearchQuery(e.target.value)}
                    data-testid="input-blog-search"
                  />
                </div>
                <Select value={blogStatusFilter} onValueChange={setBlogStatusFilter}>
                  <SelectTrigger className="w-40" data-testid="select-blog-filter">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Posts</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Drafts</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </Card>

            {/* Blog Posts List */}
            <Card className="p-0">
              {isBlogLoading ? (
                <div className="p-8 text-center text-muted-foreground">
                  Loading posts...
                </div>
              ) : filteredBlogPosts.length === 0 ? (
                <div className="p-8 text-center">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h4 className="font-semibold mb-2">No blog posts yet</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Create your first blog post to get started with content marketing.
                  </p>
                  <Button onClick={openCreateEditor} variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Post
                  </Button>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredBlogPosts.map((post) => (
                    <div key={post.id} className="p-4 hover:bg-muted/50 transition-colors" data-testid={`blog-post-${post.id}`}>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold truncate">{post.title}</h4>
                            <Badge variant={post.status === "published" ? "default" : "secondary"}>
                              {post.status === "published" ? (
                                <><Eye className="h-3 w-3 mr-1" /> Published</>
                              ) : (
                                <><EyeOff className="h-3 w-3 mr-1" /> Draft</>
                              )}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-1 mb-2">{post.excerpt}</p>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Tag className="h-3 w-3" />
                              {CATEGORIES.find(c => c.id === post.category)?.name || post.category}
                            </span>
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {post.author}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(post.createdAt).toLocaleDateString()}
                            </span>
                            <span>/blog/{post.slug}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            size="icon" 
                            variant="ghost"
                            onClick={() => togglePublishMutation.mutate(post.id)}
                            disabled={togglePublishMutation.isPending}
                            title={post.status === "published" ? "Unpublish" : "Publish"}
                            data-testid={`button-toggle-publish-${post.id}`}
                          >
                            {post.status === "published" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost"
                            onClick={() => openEditEditor(post)}
                            title="Edit post"
                            data-testid={`button-edit-post-${post.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost"
                            onClick={() => {
                              if (confirm("Are you sure you want to delete this post?")) {
                                deletePostMutation.mutate(post.id);
                              }
                            }}
                            disabled={deletePostMutation.isPending}
                            title="Delete post"
                            data-testid={`button-delete-post-${post.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{blogPosts?.length || 0}</p>
                    <p className="text-xs text-muted-foreground">Total Posts</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
                    <Eye className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{blogPosts?.filter(p => p.status === "published").length || 0}</p>
                    <p className="text-xs text-muted-foreground">Published</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                    <EyeOff className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{blogPosts?.filter(p => p.status === "draft").length || 0}</p>
                    <p className="text-xs text-muted-foreground">Drafts</p>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Full CMS Tab */}
          <TabsContent value="cms" className="space-y-6">
            <CmsManager />
          </TabsContent>

          {/* Pages CMS Tab */}
          <TabsContent value="pages" className="space-y-6">
            {/* Page Editor Dialog */}
            <Dialog open={isPageEditorOpen} onOpenChange={setIsPageEditorOpen}>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Edit {editingSection ? getSectionConfig(editingSection.pageSlug, editingSection.sectionId)?.name : "Section"}
                  </DialogTitle>
                </DialogHeader>
                
                {editingSection && (
                  <div className="space-y-4 py-4">
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <p>
                        Page: <span className="font-medium">{PAGES.find(p => p.slug === editingSection.pageSlug)?.name}</span>
                      </p>
                      <p>
                        Region: <span className="font-medium">
                          {editingSection.country 
                            ? COUNTRIES.find(c => c.code === editingSection.country)?.name 
                            : "Global (Default)"}
                        </span>
                      </p>
                    </div>
                    
                    {getSectionConfig(editingSection.pageSlug, editingSection.sectionId)?.fields.map((field) => (
                      <div key={field.name} className="space-y-2">
                        <Label htmlFor={field.name}>
                          {field.label}
                          {field.type === 'richtext' && (
                            <Badge variant="outline" className="ml-2 text-xs">Rich Text</Badge>
                          )}
                        </Label>
                        {field.type === 'richtext' ? (
                          <RichTextEditor
                            value={pageFormData[field.name] || ""}
                            onChange={(value) => setPageFormData(prev => ({ ...prev, [field.name]: value }))}
                            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                            minHeight="120px"
                          />
                        ) : field.type === 'image' ? (
                          <div className="space-y-2">
                            <Input
                              id={field.name}
                              placeholder={field.placeholder || "https://..."}
                              value={pageFormData[field.name] || ""}
                              onChange={(e) => setPageFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                              data-testid={`input-page-${field.name}`}
                            />
                            {pageFormData[field.name] && (
                              <div className="mt-2 border rounded-md overflow-hidden">
                                <img 
                                  src={pageFormData[field.name]} 
                                  alt="Preview" 
                                  className="w-full h-32 object-cover"
                                  onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
                                />
                              </div>
                            )}
                          </div>
                        ) : (
                          <Input
                            id={field.name}
                            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                            value={pageFormData[field.name] || ""}
                            onChange={(e) => setPageFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                            data-testid={`input-page-${field.name}`}
                          />
                        )}
                      </div>
                    ))}

                    <div className="flex justify-end gap-2 pt-4">
                      <Button variant="outline" onClick={() => {
                        setIsPageEditorOpen(false);
                        setEditingSection(null);
                        setPageFormData({});
                      }}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={() => {
                          if (editingSection) {
                            savePageContentMutation.mutate({
                              pageSlug: editingSection.pageSlug,
                              sectionId: editingSection.sectionId,
                              country: editingSection.country,
                              content: pageFormData,
                              existingId: editingSection.existingId,
                            });
                          }
                        }}
                        disabled={savePageContentMutation.isPending}
                        data-testid="button-save-page-content"
                      >
                        {savePageContentMutation.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>

            {/* Pages CMS Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Globe className="h-6 w-6 text-primary" />
                  Page Content Manager
                </h2>
                <p className="text-muted-foreground">Edit text and images on your website pages</p>
              </div>
            </div>

            {/* Page and Country Selector */}
            <Card className="p-4 space-y-4">
              <div>
                <Label className="text-sm font-medium mb-2 block">Select Page</Label>
                <div className="flex flex-wrap gap-2">
                  {PAGES.map(page => (
                    <Button
                      key={page.slug}
                      variant={selectedPage === page.slug ? "default" : "outline"}
                      onClick={() => setSelectedPage(page.slug)}
                      data-testid={`button-select-page-${page.slug}`}
                    >
                      {page.name}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium mb-2 block">Select Country/Region</Label>
                <div className="flex flex-wrap gap-2">
                  {COUNTRIES.map(country => (
                    <Button
                      key={country.code}
                      variant={selectedCountry === country.code ? "default" : "outline"}
                      onClick={() => setSelectedCountry(country.code)}
                      data-testid={`button-select-country-${country.code || 'global'}`}
                    >
                      {country.name}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Global content is used as fallback when country-specific content is not set.
                </p>
              </div>
            </Card>

            {/* Sections Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PAGE_SECTIONS[selectedPage as keyof typeof PAGE_SECTIONS]?.map(section => {
                const existingContent = getPageContentForSection(selectedPage, section.id, selectedCountry || undefined);
                const activeContent = getPageContentForSection(selectedPage, section.id, selectedCountry || undefined, true);
                const globalContent = getPageContentForSection(selectedPage, section.id, undefined);
                const activeGlobalContent = getPageContentForSection(selectedPage, section.id, undefined, true);
                const hasContent = !!existingContent;
                const hasActiveContent = !!activeContent;
                const hasGlobalFallback = !hasActiveContent && !!activeGlobalContent;
                const isDraft = hasContent && !hasActiveContent;
                
                return (
                  <Card key={section.id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{section.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {section.fields.length} editable fields
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant={hasActiveContent ? "default" : hasGlobalFallback ? "outline" : "secondary"}>
                          {hasActiveContent ? "Active" : hasGlobalFallback ? "Using Global" : "Default"}
                        </Badge>
                        {isDraft && (
                          <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                            Draft
                          </Badge>
                        )}
                        {selectedCountry && hasGlobalFallback && (
                          <span className="text-xs text-muted-foreground">
                            No {COUNTRIES.find(c => c.code === selectedCountry)?.name} content
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-xs text-muted-foreground mb-4">
                      <span className="font-medium">Fields: </span>
                      {section.fields.slice(0, 3).map(f => f.label).join(", ")}
                      {section.fields.length > 3 && `, +${section.fields.length - 3} more`}
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => openPageEditor(selectedPage, section.id, selectedCountry || undefined)}
                        data-testid={`button-edit-section-${section.id}`}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        {hasContent ? "Edit" : selectedCountry ? `Add ${COUNTRIES.find(c => c.code === selectedCountry)?.name}` : "Customize"}
                      </Button>
                      {hasContent && existingContent && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            if (confirm("Reset this section to default content?")) {
                              deletePageContentMutation.mutate(existingContent.id);
                            }
                          }}
                          data-testid={`button-reset-section-${section.id}`}
                        >
                          <RotateCcw className="h-4 w-4 mr-1" />
                          Reset
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
                    <Globe className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{PAGES.length}</p>
                    <p className="text-xs text-muted-foreground">Editable Pages</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
                    <Edit className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{pageContents?.length || 0}</p>
                    <p className="text-xs text-muted-foreground">Customized Sections</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-purple-100 dark:bg-purple-900/30">
                    <FileText className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {Object.values(PAGE_SECTIONS).reduce((acc, sections) => acc + sections.length, 0)}
                    </p>
                    <p className="text-xs text-muted-foreground">Total Sections</p>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Tracking Tab */}
          <TabsContent value="tracking" className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">Analytics & Tracking</h2>
                <p className="text-muted-foreground">Configure tracking pixels and conversion tracking for your ad platforms</p>
              </div>
            </div>

            {isTrackingLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="grid gap-6">
                {TRACKING_PLATFORMS.map((platform) => {
                  const currentData = trackingFormData[platform.id] || { trackingId: "", conversionLabels: {}, isActive: false };
                  const savedSetting = trackingSettings?.find(s => s.platform === platform.id);
                  const hasChanges = savedSetting ? (
                    currentData.trackingId !== (savedSetting.trackingId || "") ||
                    currentData.isActive !== (savedSetting.isActive === 1) ||
                    JSON.stringify(currentData.conversionLabels) !== JSON.stringify(savedSetting.conversionLabels || {})
                  ) : currentData.trackingId !== "" || currentData.isActive;

                  return (
                    <Card key={platform.id} className="p-6" data-testid={`tracking-card-${platform.id}`}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${currentData.isActive && currentData.trackingId ? 'bg-green-100 dark:bg-green-900/30' : 'bg-muted'}`}>
                            <BarChart3 className={`h-5 w-5 ${currentData.isActive && currentData.trackingId ? 'text-green-600' : 'text-muted-foreground'}`} />
                          </div>
                          <div>
                            <h3 className="font-semibold">{platform.name}</h3>
                            <p className="text-sm text-muted-foreground">{platform.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {currentData.isActive && currentData.trackingId && (
                            <Badge variant="default" className="bg-green-600">
                              <Check className="h-3 w-3 mr-1" />
                              Active
                            </Badge>
                          )}
                          <Button
                            size="sm"
                            variant={currentData.isActive ? "default" : "outline"}
                            onClick={() => handleTrackingChange(platform.id, "isActive", !currentData.isActive)}
                            data-testid={`toggle-${platform.id}`}
                          >
                            {currentData.isActive ? "Enabled" : "Disabled"}
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <Label htmlFor={`${platform.id}-id`}>{platform.idLabel}</Label>
                          <Input
                            id={`${platform.id}-id`}
                            placeholder={platform.idPlaceholder}
                            value={currentData.trackingId}
                            onChange={(e) => handleTrackingChange(platform.id, "trackingId", e.target.value)}
                            className="mt-1"
                            data-testid={`input-${platform.id}-id`}
                          />
                        </div>

                        {platform.conversionLabels && (
                          <div className="space-y-3 pt-2 border-t">
                            <Label className="text-sm font-medium">Conversion Labels</Label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              {platform.conversionLabels.map((label) => (
                                <div key={label.key}>
                                  <Label htmlFor={`${platform.id}-${label.key}`} className="text-xs text-muted-foreground">
                                    {label.label}
                                  </Label>
                                  <Input
                                    id={`${platform.id}-${label.key}`}
                                    placeholder={label.placeholder}
                                    value={currentData.conversionLabels[label.key] || ""}
                                    onChange={(e) => handleConversionLabelChange(platform.id, label.key, e.target.value)}
                                    className="mt-1"
                                    data-testid={`input-${platform.id}-${label.key}`}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end pt-2">
                          <Button
                            onClick={() => saveTrackingSettings(platform.id)}
                            disabled={!hasChanges || saveTrackingMutation.isPending}
                            data-testid={`save-${platform.id}`}
                          >
                            {saveTrackingMutation.isPending ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            ) : (
                              <Save className="h-4 w-4 mr-2" />
                            )}
                            Save Changes
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
                    <Check className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {trackingSettings?.filter(s => s.isActive === 1 && s.trackingId).length || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">Active Platforms</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
                    <BarChart3 className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{TRACKING_PLATFORMS.length}</p>
                    <p className="text-xs text-muted-foreground">Available Platforms</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-purple-100 dark:bg-purple-900/30">
                    <Target className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {trackingSettings?.reduce((acc, s) => acc + Object.keys(s.conversionLabels || {}).filter(k => s.conversionLabels[k]).length, 0) || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">Conversion Events</p>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-6 border-t text-xs text-muted-foreground text-center pb-20 md:pb-6">
          <p>Last updated: Real-time • All metrics based on 1,000+ active users</p>
        </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Navigation - Always visible on mobile */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg md:hidden z-50">
        <div className="grid grid-cols-3 gap-1 p-2">
          <Button
            variant={activeTab === "overview" ? "default" : "ghost"}
            className="flex flex-col items-center gap-1 h-auto py-2"
            onClick={() => handleTabChange("overview")}
            data-testid="mobile-nav-overview"
          >
            <Activity className="w-5 h-5" />
            <span className="text-xs">Dashboard</span>
          </Button>
          <Button
            variant={activeTab === "pages" ? "default" : "ghost"}
            className="flex flex-col items-center gap-1 h-auto py-2"
            onClick={() => handleTabChange("pages")}
            data-testid="mobile-nav-pages"
          >
            <Globe className="w-5 h-5" />
            <span className="text-xs">Edit Pages</span>
          </Button>
          <Button
            variant={activeTab === "blog" ? "default" : "ghost"}
            className="flex flex-col items-center gap-1 h-auto py-2"
            onClick={() => handleTabChange("blog")}
            data-testid="mobile-nav-blog"
          >
            <FileText className="w-5 h-5" />
            <span className="text-xs">Blog CMS</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
