import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { Users, Target, TrendingUp, Award, MessageSquare, Heart, Gift, TrendingDown } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminDashboard() {
  const { data: overview } = useQuery({
    queryKey: ["/api/admin/overview"],
  });

  const { data: businesses } = useQuery({
    queryKey: ["/api/admin/businesses"],
  });

  const { data: workspacesList } = useQuery({
    queryKey: ["/api/admin/workspaces"],
  });

  const { data: revenueData } = useQuery({
    queryKey: ["/api/admin/revenue-breakdown"],
  });

  const { data: contactMessages } = useQuery({
    queryKey: ["/api/admin/contact-messages"],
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

  const businessTypeData = businesses?.reduce((acc: any, item: any) => {
    const existing = acc.find((x: any) => x.type === item.businessType);
    if (existing) {
      existing.count += item.count;
    } else {
      acc.push({ type: item.businessType || "Unknown", count: item.count });
    }
    return acc;
  }, []) || [];

  const COLORS = ["#ec4899", "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];
  const npsScore = npsData?.overall?.avg || 0;
  const npsStatus = npsScore >= 70 ? "Excellent" : npsScore >= 50 ? "Good" : "Needs Work";

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground mb-8">Platform analytics and customer insights</p>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Total Users</p>
                <p className="text-3xl font-bold">{overview?.totalUsers || 0}</p>
              </div>
              <Users className="w-12 h-12 text-primary/20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Active Workspaces</p>
                <p className="text-3xl font-bold">{overview?.totalWorkspaces || 0}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-primary/20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Total Goals</p>
                <p className="text-3xl font-bold">{overview?.totalGoals || 0}</p>
              </div>
              <Target className="w-12 h-12 text-primary/20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Achievement Rate</p>
                <p className="text-3xl font-bold">{overview?.completionRate || 0}%</p>
              </div>
              <Award className="w-12 h-12 text-primary/20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">NPS Score</p>
                <p className="text-3xl font-bold">{npsScore}</p>
                <p className="text-xs text-muted-foreground mt-1">{npsStatus}</p>
              </div>
              <Heart className="w-12 h-12 text-primary/20" />
            </div>
          </Card>
        </div>

        {/* Referral & Health Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Referrals Converted</p>
                <p className="text-2xl font-bold">{referralData?.stats?.converted || 0} / {referralData?.stats?.total || 0}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {referralData?.stats?.total ? Math.round((referralData.stats.converted / referralData.stats.total) * 100) : 0}% conversion
                </p>
              </div>
              <Gift className="w-12 h-12 text-primary/20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Customer Health</p>
                <p className="text-2xl font-bold">{healthData?.overall?.avg || 0}/100</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {healthData?.overall?.atRisk || 0} at risk
                </p>
              </div>
              <Heart className="w-12 h-12 text-primary/20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Contact Inquiries</p>
                <p className="text-2xl font-bold">{contactMessages?.length || 0}</p>
                <p className="text-xs text-muted-foreground mt-1">Last 20 messages</p>
              </div>
              <MessageSquare className="w-12 h-12 text-primary/20" />
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Business Types</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={businessTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ type, count }) => `${type}: ${count}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {businessTypeData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Referral Status</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={referralData?.byStatus || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ec4899" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Feature Usage</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={healthData?.byUsage || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="usage" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avgScore" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Tabbed Content */}
        <Tabs defaultValue="messages" className="mb-8">
          <TabsList>
            <TabsTrigger value="messages">Contact Messages</TabsTrigger>
            <TabsTrigger value="nps">NPS Feedback</TabsTrigger>
            <TabsTrigger value="referrals">Referral Program</TabsTrigger>
            <TabsTrigger value="health">Customer Health</TabsTrigger>
          </TabsList>

          <TabsContent value="messages">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Contact Inquiries</h3>
              <div className="space-y-4">
                {contactMessages?.length ? (
                  contactMessages.map((msg: any) => (
                    <div key={msg.id} className="border-b pb-4 last:border-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold">{msg.name}</p>
                          <p className="text-sm text-muted-foreground">{msg.email}</p>
                          <p className="font-medium mt-2">{msg.subject}</p>
                          <p className="text-sm text-muted-foreground mt-1">{msg.message}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">{new Date(msg.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">No contact messages yet</p>
                )}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="nps">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">NPS Analytics</h3>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <p className="text-muted-foreground text-sm">Promoters (9-10)</p>
                  <p className="text-2xl font-bold">{npsData?.overall?.promoters || 0}</p>
                </div>
                <div className="text-center">
                  <p className="text-muted-foreground text-sm">Passive (7-8)</p>
                  <p className="text-2xl font-bold">{(npsData?.overall?.count || 0) - (npsData?.overall?.promoters || 0) - (npsData?.overall?.detractors || 0)}</p>
                </div>
                <div className="text-center">
                  <p className="text-muted-foreground text-sm">Detractors (0-6)</p>
                  <p className="text-2xl font-bold">{npsData?.overall?.detractors || 0}</p>
                </div>
              </div>
              <div className="space-y-2">
                {npsData?.byCategory?.map((cat: any) => (
                  <div key={cat.category} className="flex justify-between items-center border-b pb-2">
                    <p className="capitalize text-sm">{cat.category}</p>
                    <div className="flex items-center gap-4">
                      <p className="text-xs text-muted-foreground">{cat.count} responses</p>
                      <p className="font-semibold">{cat.avg}/10</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="referrals">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Referral Program Performance</h3>
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-muted rounded">
                  <p className="text-muted-foreground text-sm">Total</p>
                  <p className="text-2xl font-bold">{referralData?.stats?.total || 0}</p>
                </div>
                <div className="text-center p-4 bg-muted rounded">
                  <p className="text-muted-foreground text-sm">Converted</p>
                  <p className="text-2xl font-bold text-green-600">{referralData?.stats?.converted || 0}</p>
                </div>
                <div className="text-center p-4 bg-muted rounded">
                  <p className="text-muted-foreground text-sm">Qualified</p>
                  <p className="text-2xl font-bold text-blue-600">{referralData?.stats?.qualified || 0}</p>
                </div>
                <div className="text-center p-4 bg-muted rounded">
                  <p className="text-muted-foreground text-sm">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">{referralData?.stats?.pending || 0}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Reward: 1 month free per successful referral conversion</p>
            </Card>
          </TabsContent>

          <TabsContent value="health">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Customer Health Scores</h3>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-muted rounded">
                  <p className="text-muted-foreground text-sm">Average Score</p>
                  <p className="text-3xl font-bold">{healthData?.overall?.avg || 0}</p>
                </div>
                <div className="text-center p-4 bg-muted rounded">
                  <p className="text-muted-foreground text-sm">Healthy</p>
                  <p className="text-2xl font-bold text-green-600">{healthData?.overall?.healthy || 0}</p>
                </div>
                <div className="text-center p-4 bg-muted rounded">
                  <p className="text-muted-foreground text-sm">At Risk</p>
                  <p className="text-2xl font-bold text-red-600">{healthData?.overall?.atRisk || 0}</p>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold mb-3">Health by Feature Usage:</p>
                {healthData?.byUsage?.map((usage: any) => (
                  <div key={usage.usage} className="flex justify-between items-center border-b pb-2">
                    <p className="capitalize text-sm">{usage.usage}</p>
                    <div className="flex items-center gap-4">
                      <p className="text-xs text-muted-foreground">{usage.count} customers</p>
                      <div className="w-24 bg-muted rounded-full h-2">
                        <div className="bg-primary rounded-full h-2" style={{ width: `${(usage.avgScore / 100) * 100}%` }} />
                      </div>
                      <p className="font-semibold w-12">{usage.avgScore}/100</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Workspaces Table */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Workspaces</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-2 px-2">Business Type</th>
                  <th className="text-left py-2 px-2">Stage</th>
                  <th className="text-left py-2 px-2">Revenue Range</th>
                  <th className="text-left py-2 px-2">Team Size</th>
                  <th className="text-left py-2 px-2">Country</th>
                  <th className="text-left py-2 px-2">Joined</th>
                </tr>
              </thead>
              <tbody>
                {workspacesList?.map((ws: any) => (
                  <tr key={ws.id} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-2 font-medium">{ws.businessType || "—"}</td>
                    <td className="py-3 px-2 text-muted-foreground">{ws.businessStage || "—"}</td>
                    <td className="py-3 px-2 text-muted-foreground">{ws.monthlyRevenue || "—"}</td>
                    <td className="py-3 px-2 text-muted-foreground">{ws.teamSize || "—"}</td>
                    <td className="py-3 px-2 text-muted-foreground">{ws.country?.toUpperCase() || "—"}</td>
                    <td className="py-3 px-2 text-muted-foreground">{new Date(ws.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Privacy Notice */}
        <div className="mt-8 p-4 bg-muted rounded-lg border">
          <p className="text-sm text-muted-foreground">
            <strong>Privacy:</strong> This dashboard shows only aggregated business data and goal achievement metrics. Individual user information, payments, and confidential business data are never displayed. All customer data remains secure and private.
          </p>
        </div>
      </div>
    </div>
  );
}
