import { useQuery } from "@tanstack/react-query";
import { AppNav } from "@/components/app-nav";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, TrendingUp, Users, DollarSign, Target } from "lucide-react";

interface AgencyData {
  agency: any;
  projects: any[];
  timeTracking: any;
  advertising: any;
  socialMedia: any;
  email: any;
  website: any;
  sales: any;
  accounting: any;
  payroll: any;
}

export default function Metrics() {
  const { data: agencyData, isLoading } = useQuery<AgencyData>({
    queryKey: ["/api/mock-agency-data"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!agencyData) return null;

  return (
    <>
      <AppNav />
      <main className="w-full">
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-7xl mx-auto p-4 md:p-8 py-12 md:py-16">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">{agencyData.agency.name}</h1>
              <p className="text-lg text-muted-foreground">Integrated metrics from all connected tools</p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Trello</Badge>
                <Badge variant="secondary">Harvest</Badge>
                <Badge variant="secondary">Google Ads</Badge>
                <Badge variant="secondary">GA4</Badge>
                <Badge variant="secondary">Mailchimp</Badge>
                <Badge variant="secondary">Pipedrive</Badge>
                <Badge variant="secondary">QuickBooks</Badge>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto p-4 md:p-8 py-12 md:py-16 space-y-12">
          {/* Projects Overview */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Projects (Trello)</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {agencyData.projects.map((project) => (
                <Card key={project.id} className="hover-elevate">
                  <CardHeader>
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <CardDescription>{project.client}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="text-sm">
                      <span className="font-semibold">{project.completedTasks}/{project.tasks}</span> tasks complete
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${(project.completedTasks / project.tasks) * 100}%` }}
                      />
                    </div>
                    <Badge className="text-xs">Due: {project.dueDate}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Time Tracking */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Time Tracking (Harvest)</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Hours</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.timeTracking.thisMonth.totalHours}h</div>
                  <p className="text-sm text-muted-foreground">{agencyData.timeTracking.thisMonth.billableHours}h billable</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Billable Amount</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">${agencyData.timeTracking.thisMonth.billableAmount.toLocaleString()}</div>
                  <p className="text-sm text-muted-foreground">This month</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Team Utilization</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.timeTracking.teamUtilization}%</div>
                  <p className="text-sm text-muted-foreground">Utilization rate</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Advertising */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Advertising Performance</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Google Ads */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Google Ads</CardTitle>
                  <CardDescription>Performance this month</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-2xl font-bold">${agencyData.advertising.googleAds.thisMonth.spend}</div>
                  <div className="space-y-1 text-sm">
                    <div>Conversions: {agencyData.advertising.googleAds.thisMonth.conversions}</div>
                    <div>ROAS: {agencyData.advertising.googleAds.thisMonth.roas}x</div>
                    <div>CTR: {agencyData.advertising.googleAds.thisMonth.ctr}%</div>
                  </div>
                </CardContent>
              </Card>

              {/* Facebook Ads */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Facebook Ads</CardTitle>
                  <CardDescription>Performance this month</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-2xl font-bold">${agencyData.advertising.facebook.thisMonth.spend}</div>
                  <div className="space-y-1 text-sm">
                    <div>Conversions: {agencyData.advertising.facebook.thisMonth.conversions}</div>
                    <div>ROAS: {agencyData.advertising.facebook.thisMonth.roas}x</div>
                    <div>CTR: {agencyData.advertising.facebook.thisMonth.ctr}%</div>
                  </div>
                </CardContent>
              </Card>

              {/* LinkedIn Ads */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">LinkedIn Ads</CardTitle>
                  <CardDescription>Performance this month</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-2xl font-bold">${agencyData.advertising.linkedin.thisMonth.spend}</div>
                  <div className="space-y-1 text-sm">
                    <div>Conversions: {agencyData.advertising.linkedin.thisMonth.conversions}</div>
                    <div>ROAS: {agencyData.advertising.linkedin.thisMonth.roas}x</div>
                    <div>CTR: {agencyData.advertising.linkedin.thisMonth.ctr}%</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Social Media (Hootsuite)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Posts Published</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.socialMedia.thisMonth.postsPublished}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Engagement</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.socialMedia.thisMonth.totalEngagement.toLocaleString()}</div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Email */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Email Campaigns (Mailchimp)</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Subscribers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.email.thisMonth.subscriberCount.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Avg Open Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.email.thisMonth.avgOpenRate}%</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Avg Click Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.email.thisMonth.avgClickRate}%</div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Website Analytics */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Website Analytics (GA4)</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.website.thisMonth.users.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.website.thisMonth.sessions.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pageviews</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.website.thisMonth.pageviews.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Bounce Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.website.thisMonth.bounceRate}%</div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sales Pipeline */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Sales Pipeline (Pipedrive)</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pipeline Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">${agencyData.sales.thisMonth.pipelineValue.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Deals in Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.sales.thisMonth.dealsInProgress}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Closed Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">${agencyData.sales.thisMonth.closedValue.toLocaleString()}</div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Financial Overview */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Financial Overview (QuickBooks)</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">${agencyData.accounting.thisMonth.revenue.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">${agencyData.accounting.thisMonth.expenses.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Profit</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">${agencyData.accounting.thisMonth.profit.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Profit Margin</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{agencyData.accounting.thisMonth.profitMargin}%</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
