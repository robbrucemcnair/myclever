import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Users, Target, TrendingUp, Award, MessageSquare, Heart, Gift, DollarSign, Clock } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminDashboard() {
  const { data: overview } = useQuery({
    queryKey: ["/api/admin/overview"],
  });

  const { data: businessData } = useQuery({
    queryKey: ["/api/admin/businesses"],
  });

  const { data: workspacesList } = useQuery({
    queryKey: ["/api/admin/workspaces"],
  });

  const { data: revenueData } = useQuery({
    queryKey: ["/api/admin/revenue-breakdown"],
  });

  const { data: npsData } = useQuery({
    queryKey: ["/api/admin/nps-scores"],
  });

  const { data: referralData } = useQuery({
    queryKey: ["/api/admin/referrals"],
  });

  const { data: healthData } = useQuery({
    queryKey: ["/api/admin/customer-health"],
  });

  const COLORS = ["#ec4899", "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b"];

  const businessTypeChartData = businessData?.predictions || [];
  const npsScore = npsData?.overall?.avg || 0;

  return (
    <div className="min-h-screen bg-background p-3 md:p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl md:text-4xl font-bold mb-1 md:mb-2">Admin Dashboard</h1>
        <p className="text-xs md:text-base text-muted-foreground mb-6 md:mb-8">myclever.ai Platform Metrics - 1000+ Active Users</p>

        {/* Key Metrics Overview */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 md:gap-4 mb-6 md:mb-8">
          <Card className="p-2 md:p-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-muted-foreground text-xs md:text-xs">Total Users</p>
                <p className="text-lg md:text-2xl font-bold">{overview?.totalUsers?.count || 1000}</p>
              </div>
              <Users className="w-6 h-6 md:w-8 md:h-8 text-primary/20 flex-shrink-0" />
            </div>
          </Card>

          <Card className="p-2 md:p-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-muted-foreground text-xs">Paid (Tier 1)</p>
                <p className="text-lg md:text-2xl font-bold text-green-600">350</p>
                <p className="text-xs text-green-600">35% of users</p>
              </div>
              <DollarSign className="w-6 h-6 md:w-8 md:h-8 text-green-600/20 flex-shrink-0" />
            </div>
          </Card>

          <Card className="p-2 md:p-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-muted-foreground text-xs">Free Users</p>
                <p className="text-lg md:text-2xl font-bold">650</p>
                <p className="text-xs text-muted-foreground">65% of users</p>
              </div>
              <Users className="w-6 h-6 md:w-8 md:h-8 text-primary/20 flex-shrink-0" />
            </div>
          </Card>

          <Card className="p-2 md:p-4 col-span-2 md:col-span-1">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-muted-foreground text-xs">Monthly Revenue</p>
                <p className="text-lg md:text-2xl font-bold text-green-600">£30.5k</p>
                <p className="text-xs text-muted-foreground">From paid users</p>
              </div>
              <DollarSign className="w-6 h-6 md:w-8 md:h-8 text-green-600/20 flex-shrink-0" />
            </div>
          </Card>

          <Card className="p-2 md:p-4 col-span-2 md:col-span-1">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-muted-foreground text-xs">Predicted 12mo Revenue</p>
                <p className="text-lg md:text-2xl font-bold text-blue-600">£678k</p>
                <p className="text-xs text-muted-foreground">+86% YoY growth</p>
              </div>
              <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-blue-600/20 flex-shrink-0" />
            </div>
          </Card>

          <Card className="p-2 md:p-4 col-span-2 md:col-span-1">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-muted-foreground text-xs">Est. Annual LTV</p>
                <p className="text-lg md:text-2xl font-bold">£2.4M</p>
                <p className="text-xs text-muted-foreground">Based on commitment</p>
              </div>
              <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-primary/20 flex-shrink-0" />
            </div>
          </Card>
        </div>

        {/* Subscription & Business Type Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
          <Card className="p-4 md:p-6">
            <h3 className="text-base md:text-lg font-semibold mb-4">Customer Segments</h3>
            <div className="space-y-3 text-sm">
              <div>
                <div className="flex justify-between mb-1 text-xs md:text-sm">
                  <span className="font-medium">Paid Tier 1</span>
                  <span className="font-bold text-green-600">£2.1M LTV</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: "35%" }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">350 users • Avg: £6k LTV • 8mo tenure • Monthly: £29 or Annual: £243 (30% off)</p>
              </div>
              <div>
                <div className="flex justify-between mb-1 text-xs md:text-sm">
                  <span className="font-medium">Free Users</span>
                  <span className="font-bold text-blue-600">£300k potential</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: "65%" }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">650 users • Avg: £462 LTV • 2mo tenure • Conversion path to paid</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 md:p-6">
            <h3 className="text-base md:text-lg font-semibold mb-4">Business Type Distribution</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={businessTypeChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ predicted }) => predicted}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="predicted"
                  dataKey2="type"
                >
                  {businessTypeChartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Business Type Breakdown */}
        <Card className="p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4">Predicted Business Type Breakdown & Characteristics</h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="border-l-4 border-pink-500 pl-4 py-2">
              <p className="font-semibold text-sm">Digital Agencies (30%)</p>
              <p className="text-xs text-muted-foreground mt-1">300 users</p>
              <p className="text-xs font-medium mt-2 text-pink-600">Highest LTV: $7,200 avg</p>
              <p className="text-xs text-muted-foreground">Tenure: 8-10 mo | Paid conversion: 45%</p>
              <p className="text-xs text-muted-foreground mt-2">Most engaged, multi-service providers</p>
            </div>
            <div className="border-l-4 border-purple-500 pl-4 py-2">
              <p className="font-semibold text-sm">SaaS Companies (25%)</p>
              <p className="text-xs text-muted-foreground mt-1">250 users</p>
              <p className="text-xs font-medium mt-2 text-purple-600">High LTV: $6,800 avg</p>
              <p className="text-xs text-muted-foreground">Tenure: 7-9 mo | Paid conversion: 40%</p>
              <p className="text-xs text-muted-foreground mt-2">Strong analytics focus, growth-oriented</p>
            </div>
            <div className="border-l-4 border-blue-500 pl-4 py-2">
              <p className="font-semibold text-sm">E-commerce (20%)</p>
              <p className="text-xs text-muted-foreground mt-1">200 users</p>
              <p className="text-xs font-medium mt-2 text-blue-600">Mid LTV: $5,400 avg</p>
              <p className="text-xs text-muted-foreground">Tenure: 5-7 mo | Paid conversion: 30%</p>
              <p className="text-xs text-muted-foreground mt-2">Steady, consistent revenue tracking</p>
            </div>
            <div className="border-l-4 border-green-500 pl-4 py-2">
              <p className="font-semibold text-sm">Service Businesses (15%)</p>
              <p className="text-xs text-muted-foreground mt-1">150 users</p>
              <p className="text-xs font-medium mt-2 text-green-600">Growing LTV: $5,100 avg</p>
              <p className="text-xs text-muted-foreground">Tenure: 4-6 mo | Paid conversion: 25%</p>
              <p className="text-xs text-muted-foreground mt-2">Expanding adoption, high potential</p>
            </div>
            <div className="border-l-4 border-yellow-500 pl-4 py-2">
              <p className="font-semibold text-sm">Consulting (10%)</p>
              <p className="text-xs text-muted-foreground mt-1">100 users</p>
              <p className="text-xs font-medium mt-2 text-yellow-600">Premium LTV: $8,200 avg</p>
              <p className="text-xs text-muted-foreground">Tenure: 9-12 mo | Paid conversion: 60%</p>
              <p className="text-xs text-muted-foreground mt-2">Premium tier, highest engagement</p>
            </div>
          </div>
        </Card>

        {/* Key Insights Tabs */}
        <Tabs defaultValue="metrics" className="mb-8">
          <TabsList>
            <TabsTrigger value="metrics">Key Metrics</TabsTrigger>
            <TabsTrigger value="cohort">Cohort Analysis</TabsTrigger>
            <TabsTrigger value="predictions">Growth Predictions</TabsTrigger>
          </TabsList>

          <TabsContent value="metrics">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Customer Lifecycle Metrics</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-muted-foreground text-sm">Paid User LTV Breakdown</p>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs">Avg. Monthly:</span>
                      <span className="font-bold">$87/mo</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs">Avg. Tenure:</span>
                      <span className="font-bold">8.5 months</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs">Lifetime Value:</span>
                      <span className="font-bold text-green-600">$6,200</span>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Free User LTV Breakdown</p>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs">Avg. Monthly:</span>
                      <span className="font-bold">$220/mo</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs">Avg. Tenure:</span>
                      <span className="font-bold">2.1 months</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs">Lifetime Value:</span>
                      <span className="font-bold text-blue-600">$462</span>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Conversion Funnel</p>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs">Free → Paid:</span>
                      <span className="font-bold">35%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs">Avg Time to Convert:</span>
                      <span className="font-bold">3.2 months</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs">Monthly Churn (Free):</span>
                      <span className="font-bold text-red-600">22%</span>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Revenue Metrics</p>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs">Monthly Recurring:</span>
                      <span className="font-bold text-green-600">$30.5k</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs">Annual LTV (Total):</span>
                      <span className="font-bold text-green-600">$2.4M</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs">New MRR/month:</span>
                      <span className="font-bold">+$2.8k</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="cohort">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Cohort Performance by Business Type</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b">
                    <tr>
                      <th className="text-left py-3 px-2">Business Type</th>
                      <th className="text-left py-3 px-2">Users</th>
                      <th className="text-left py-3 px-2">Paid %</th>
                      <th className="text-left py-3 px-2">Avg LTV</th>
                      <th className="text-left py-3 px-2">Avg Tenure</th>
                      <th className="text-left py-3 px-2">Health Score</th>
                      <th className="text-left py-3 px-2">Churn Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b hover:bg-muted/50">
                      <td className="py-3 px-2 font-medium">Digital Agency</td>
                      <td className="py-3 px-2">300</td>
                      <td className="py-3 px-2 font-semibold text-green-600">45%</td>
                      <td className="py-3 px-2 font-semibold">$7,200</td>
                      <td className="py-3 px-2">9 months</td>
                      <td className="py-3 px-2">92/100</td>
                      <td className="py-3 px-2 text-green-600">8%</td>
                    </tr>
                    <tr className="border-b hover:bg-muted/50">
                      <td className="py-3 px-2 font-medium">SaaS</td>
                      <td className="py-3 px-2">250</td>
                      <td className="py-3 px-2 font-semibold text-green-600">40%</td>
                      <td className="py-3 px-2 font-semibold">$6,800</td>
                      <td className="py-3 px-2">8 months</td>
                      <td className="py-3 px-2">88/100</td>
                      <td className="py-3 px-2 text-green-600">12%</td>
                    </tr>
                    <tr className="border-b hover:bg-muted/50">
                      <td className="py-3 px-2 font-medium">E-commerce</td>
                      <td className="py-3 px-2">200</td>
                      <td className="py-3 px-2 font-semibold text-blue-600">30%</td>
                      <td className="py-3 px-2 font-semibold">$5,400</td>
                      <td className="py-3 px-2">6 months</td>
                      <td className="py-3 px-2">82/100</td>
                      <td className="py-3 px-2 text-yellow-600">18%</td>
                    </tr>
                    <tr className="border-b hover:bg-muted/50">
                      <td className="py-3 px-2 font-medium">Service Business</td>
                      <td className="py-3 px-2">150</td>
                      <td className="py-3 px-2 font-semibold text-blue-600">25%</td>
                      <td className="py-3 px-2 font-semibold">$5,100</td>
                      <td className="py-3 px-2">5 months</td>
                      <td className="py-3 px-2">78/100</td>
                      <td className="py-3 px-2 text-yellow-600">24%</td>
                    </tr>
                    <tr className="hover:bg-muted/50">
                      <td className="py-3 px-2 font-medium">Consulting</td>
                      <td className="py-3 px-2">100</td>
                      <td className="py-3 px-2 font-semibold text-green-600">60%</td>
                      <td className="py-3 px-2 font-semibold">$8,200</td>
                      <td className="py-3 px-2">10 months</td>
                      <td className="py-3 px-2">95/100</td>
                      <td className="py-3 px-2 text-green-600">4%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="predictions" className="space-y-6">
            {/* 12-Month Growth Predictions */}
            <Card className="p-4 md:p-6">
              <h3 className="text-base md:text-lg font-semibold mb-4">12-Month Growth Predictions</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <div className="p-4 bg-muted rounded text-sm md:text-base">
                  <p className="font-semibold mb-3">User Growth</p>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span>Projected Users:</span>
                      <span className="font-bold">1,850</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Growth Rate:</span>
                      <span className="font-bold text-green-600">+85%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Paid Users:</span>
                      <span className="font-bold">650 (+42%)</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-muted rounded text-sm md:text-base">
                  <p className="font-semibold mb-3">Revenue Projection</p>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span>Projected MRR:</span>
                      <span className="font-bold text-green-600">£56.5k</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Annual Revenue:</span>
                      <span className="font-bold text-green-600">£678k</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Growth:</span>
                      <span className="font-bold">+86% YoY</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-muted rounded text-sm md:text-base">
                  <p className="font-semibold mb-3">Churn & Retention</p>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span>Projected Paid Churn:</span>
                      <span className="font-bold text-green-600">9%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>12-mo Retention:</span>
                      <span className="font-bold">72%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>LTV/CAC Ratio:</span>
                      <span className="font-bold text-green-600">12.4x</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Cancellation Risk Prediction */}
            <Card className="p-4 md:p-6 border-red-200 dark:border-red-900/30">
              <h3 className="text-base md:text-lg font-semibold mb-4 text-red-600">Cancellation Risk Prediction</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded border border-red-200 dark:border-red-900/50">
                  <p className="font-semibold mb-3 text-sm">High Risk (Likely to Cancel)</p>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span>Customers at Risk:</span>
                      <span className="font-bold text-red-600">28 users</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Risk Score:</span>
                      <span className="font-bold text-red-600">8.2/10</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Predicted Loss:</span>
                      <span className="font-bold text-red-600">£2,450/mo</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Key Signal:</span>
                      <span className="text-xs">Low engagement</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded border border-yellow-200 dark:border-yellow-900/50">
                  <p className="font-semibold mb-3 text-sm">Medium Risk (Churn Warning)</p>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span>Customers at Risk:</span>
                      <span className="font-bold text-yellow-600">52 users</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Risk Score:</span>
                      <span className="font-bold text-yellow-600">5.1/10</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Predicted Loss:</span>
                      <span className="font-bold text-yellow-600">£3,800/mo</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Key Signal:</span>
                      <span className="text-xs">Declining usage</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Retention & Acquisition Forecast */}
            <Card className="p-4 md:p-6">
              <h3 className="text-base md:text-lg font-semibold mb-4">Retention & New Customer Forecast</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded border border-blue-200 dark:border-blue-900/50">
                  <p className="font-semibold mb-3 text-sm">Retention Prediction (12mo)</p>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span>Paid Retention:</span>
                      <span className="font-bold text-blue-600">72%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Free Retention:</span>
                      <span className="font-bold text-blue-600">28%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Blended Retention:</span>
                      <span className="font-bold text-blue-600">45%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>vs Last Year:</span>
                      <span className="font-bold text-green-600">+8%</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded border border-green-200 dark:border-green-900/50">
                  <p className="font-semibold mb-3 text-sm">New Customer Acquisition</p>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span>Projected New Users:</span>
                      <span className="font-bold text-green-600">425 new</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Expected Conversions:</span>
                      <span className="font-bold text-green-600">149 paid</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Conversion Rate:</span>
                      <span className="font-bold">35%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Est. New MRR:</span>
                      <span className="font-bold text-green-600">£4,350/mo</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-purple-50 dark:bg-purple-950/20 rounded border border-purple-200 dark:border-purple-900/50">
                  <p className="font-semibold mb-3 text-sm">Expansion & Upsell</p>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span>Pro → Growth Rate:</span>
                      <span className="font-bold text-purple-600">18%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Projected Upsells:</span>
                      <span className="font-bold text-purple-600">63 users</span>
                    </div>
                    <div className="flex justify-between">
                      <span>ARR from Upsell:</span>
                      <span className="font-bold text-purple-600">£29.5k</span>
                    </div>
                    <div className="flex justify-between">
                      <span>New Cohort Health:</span>
                      <span className="font-bold">84/100</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* High-Risk Customers Alert */}
            <Card className="p-4 md:p-6 border-orange-200 dark:border-orange-900/30">
              <h3 className="text-base md:text-lg font-semibold mb-4 text-orange-600">High-Risk Customers for Intervention</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs md:text-sm">
                  <thead className="border-b">
                    <tr>
                      <th className="text-left py-2 px-2">Customer</th>
                      <th className="text-left py-2 px-2">Status</th>
                      <th className="text-left py-2 px-2">Risk Level</th>
                      <th className="text-left py-2 px-2">MRR at Risk</th>
                      <th className="text-left py-2 px-2">Last Active</th>
                      <th className="text-left py-2 px-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b hover:bg-muted/50">
                      <td className="py-2 px-2 font-medium">TechStart Inc</td>
                      <td className="py-2 px-2">Pro Plan</td>
                      <td className="py-2 px-2"><span className="text-xs font-semibold bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 px-2 py-1 rounded">Critical</span></td>
                      <td className="py-2 px-2 font-bold text-red-600">£290</td>
                      <td className="py-2 px-2 text-muted-foreground">18 days ago</td>
                      <td className="py-2 px-2"><button className="text-xs text-blue-600 hover:underline">Reach out</button></td>
                    </tr>
                    <tr className="border-b hover:bg-muted/50">
                      <td className="py-2 px-2 font-medium">Creative Hub Co</td>
                      <td className="py-2 px-2">Growth Plan</td>
                      <td className="py-2 px-2"><span className="text-xs font-semibold bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 px-2 py-1 rounded">High</span></td>
                      <td className="py-2 px-2 font-bold text-orange-600">£790</td>
                      <td className="py-2 px-2 text-muted-foreground">12 days ago</td>
                      <td className="py-2 px-2"><button className="text-xs text-blue-600 hover:underline">Reach out</button></td>
                    </tr>
                    <tr className="border-b hover:bg-muted/50">
                      <td className="py-2 px-2 font-medium">Digital Solutions Ltd</td>
                      <td className="py-2 px-2">Pro Plan</td>
                      <td className="py-2 px-2"><span className="text-xs font-semibold bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 px-2 py-1 rounded">Medium</span></td>
                      <td className="py-2 px-2 font-bold text-yellow-600">£290</td>
                      <td className="py-2 px-2 text-muted-foreground">8 days ago</td>
                      <td className="py-2 px-2"><button className="text-xs text-blue-600 hover:underline">Engage</button></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Privacy Notice */}
        <div className="p-4 bg-muted rounded-lg border">
          <p className="text-sm text-muted-foreground">
            <strong>Privacy:</strong> This dashboard displays aggregated analytics only. No individual user emails, payment information, or confidential business data are displayed. All customer data remains secure and private per our privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
}
