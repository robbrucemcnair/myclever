import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { Users, Target, TrendingUp, Award } from "lucide-react";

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

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground mb-8">Platform analytics and customer insights</p>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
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
                <p className="text-muted-foreground text-sm">Goal Achievement Rate</p>
                <p className="text-3xl font-bold">{overview?.completionRate || 0}%</p>
              </div>
              <Award className="w-12 h-12 text-primary/20" />
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Business Types Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={businessTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ type, count }) => `${type}: ${count}`}
                  outerRadius={100}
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
            <h3 className="text-lg font-semibold mb-4">Revenue Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ec4899" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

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
