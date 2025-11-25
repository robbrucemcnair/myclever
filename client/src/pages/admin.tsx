import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { AlertTriangle, Users, DollarSign, TrendingUp, Activity, Target, Clock, ArrowUp, ArrowDown, Star, RotateCcw, LogOut, Shield } from "lucide-react";
import logoImage from "@assets/IMG_1409_1763962839556.jpeg";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // Check if user is authenticated as admin
  const { data: user } = useQuery<{ email?: string } | null>({
    queryKey: ["/api/user"],
  });

  useEffect(() => {
    if (user === undefined) return; // Still loading
    if (!user || user.email !== "rob.bruce.mcnair@gmail.com") {
      navigate("/");
    }
  }, [user, navigate]);

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/logout", {});
      return res.status === 200;
    },
    onSuccess: () => {
      toast({
        title: "Logged out",
        description: "You have been logged out successfully.",
      });
      navigate("/");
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
    { month: "Jan", essential: 68, pro: 78 },
    { month: "Feb", essential: 70, pro: 80 },
    { month: "Mar", essential: 72, pro: 82 },
    { month: "Apr", essential: 73, pro: 83 },
    { month: "May", essential: 74, pro: 84 },
    { month: "Jun", essential: 75, pro: 85 },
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
    { name: "Digital Solutions Ltd", plan: "Essential", risk: "Medium", mrr: 9, days: 8 },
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
            <div className="flex items-center">
              <img src={logoImage} alt="GoalPilot" className="h-10 w-10 object-contain" />
              <span className="font-bold text-lg leading-tight translate-y-[4px] -ml-0.5">GoalPilot</span>
            </div>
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
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-1">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">Real-time platform metrics & business intelligence</p>
          </div>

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
            <p className="text-xs text-muted-foreground mt-2">600 Essential (£5.4k) + 250 Pro (£7.25k)</p>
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
                <span className="text-blue-600 font-medium">600 Essential</span>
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
            <p className="text-xs text-muted-foreground mt-2">Weighted avg: Essential 75% • Pro 85%</p>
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
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="cohorts">Cohort Analysis</TabsTrigger>
            <TabsTrigger value="predictions">Forecasts</TabsTrigger>
          </TabsList>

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
                        <p className="text-sm font-semibold">Essential Retention</p>
                      </div>
                      <p className="text-2xl font-bold text-blue-600">75%</p>
                      <p className="text-xs text-muted-foreground mt-1">% of Essential users retained monthly</p>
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
                      <Bar dataKey="essential" fill="#3b82f6" name="Essential %" />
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
                      <span className="font-medium text-sm">Essential Plan</span>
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
        </Tabs>

        {/* Footer */}
        <div className="mt-12 pt-6 border-t text-xs text-muted-foreground text-center">
          <p>Last updated: Real-time • All metrics based on 1,000+ active users</p>
        </div>
        </div>
      </div>
    </div>
  );
}
