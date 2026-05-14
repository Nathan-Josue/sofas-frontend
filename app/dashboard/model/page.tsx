"use client"

import {
  IconActivity,
  IconBrain,
  IconChartBar,
  IconCircleCheckFilled,
  IconClock,
  IconRefresh,
  IconTarget,
  IconTrendingUp,
} from "@tabler/icons-react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { AppSidebar } from '@/components/app-sidebar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Separator } from '@/components/ui/separator'
import {
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar'
import { SiteHeader } from '@/components/site-header'

const modelMetrics = {
  accuracy: 94.7,
  precision: 91.2,
  recall: 89.8,
  f1Score: 90.5,
  prAuc: 0.934,
  totalPredictions: 128457,
  lastUpdated: "2024-07-01 14:32:15",
  modelVersion: "v2.4.1",
  status: "Healthy",
}

const accuracyOverTime = [
  { month: "Jan", accuracy: 91.2, precision: 88.5, recall: 86.3 },
  { month: "Feb", accuracy: 92.1, precision: 89.2, recall: 87.1 },
  { month: "Mar", accuracy: 92.8, precision: 89.8, recall: 88.2 },
  { month: "Apr", accuracy: 93.5, precision: 90.4, recall: 88.9 },
  { month: "May", accuracy: 94.1, precision: 90.8, recall: 89.4 },
  { month: "Jun", accuracy: 94.7, precision: 91.2, recall: 89.8 },
]

const predictionDistribution = [
  { riskLevel: "Low", count: 8234, percentage: 64.1 },
  { riskLevel: "Medium", count: 2847, percentage: 22.2 },
  { riskLevel: "High", count: 1289, percentage: 10.0 },
  { riskLevel: "Critical", count: 477, percentage: 3.7 },
]

const recentAlerts = [
  { time: "2 hours ago", message: "Model drift detected in provider feature", severity: "warning" },
  { time: "1 day ago", message: "Prediction latency increased by 15%", severity: "info" },
  { time: "3 days ago", message: "New model version deployed successfully", severity: "success" },
  { time: "5 days ago", message: "Training data refresh completed", severity: "success" },
]

const metricsChartConfig = {
  accuracy: {
    label: "Accuracy",
    color: "var(--primary)",
  },
  precision: {
    label: "Precision",
    color: "var(--chart-2)",
  },
  recall: {
    label: "Recall",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

const distributionChartConfig = {
  count: {
    label: "Claims",
    color: "var(--primary)",
  },
} satisfies ChartConfig

function MetricCard({
  title,
  value,
  suffix = "%",
  description,
  trend,
}: {
  title: string
  value: number
  suffix?: string
  description: string
  trend?: number
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-3xl font-bold tabular-nums">
          {value}
          <span className="text-lg text-muted-foreground">{suffix}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {trend !== undefined && (
          <div className="flex items-center gap-1 text-sm">
            <IconTrendingUp className="size-4 text-green-500" />
            <span className="text-green-600 dark:text-green-400 font-medium">
              +{trend}%
            </span>
            <span className="text-muted-foreground">vs last month</span>
          </div>
        )}
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  )
}

export default function ModelMonitoringPage() {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
          {/* Model Status Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10">
                <IconBrain className="size-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Fraud Detection Model</h1>
                <p className="text-sm text-muted-foreground">
                  Version {modelMetrics.modelVersion} | Last updated:{" "}
                  {modelMetrics.lastUpdated}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge
                variant="outline"
                className="border-green-500/50 text-green-600 dark:text-green-400"
              >
                <IconCircleCheckFilled className="mr-1 size-3 fill-green-500" />
                {modelMetrics.status}
              </Badge>
              <Button variant="outline" size="sm">
                <IconRefresh className="mr-2 size-4" />
                Retrain Model
              </Button>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Accuracy"
              value={modelMetrics.accuracy}
              description="Overall prediction accuracy"
              trend={0.6}
            />
            <MetricCard
              title="Precision"
              value={modelMetrics.precision}
              description="True positives / predicted positives"
              trend={0.4}
            />
            <MetricCard
              title="Recall"
              value={modelMetrics.recall}
              description="True positives / actual positives"
              trend={0.4}
            />
            <MetricCard
              title="F1 Score"
              value={modelMetrics.f1Score}
              description="Harmonic mean of precision and recall"
              trend={0.4}
            />
          </div>

          {/* Additional Metrics */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>PR-AUC</CardDescription>
                <CardTitle className="text-3xl font-bold tabular-nums">
                  {modelMetrics.prAuc}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Precision-Recall Area Under Curve
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Predictions</CardDescription>
                <CardTitle className="text-3xl font-bold tabular-nums">
                  {modelMetrics.totalPredictions.toLocaleString()}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Since model deployment
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Avg. Latency</CardDescription>
                <CardTitle className="text-3xl font-bold tabular-nums">
                  45<span className="text-lg text-muted-foreground">ms</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Average prediction time
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconChartBar className="size-5" />
                  Performance Over Time
                </CardTitle>
                <CardDescription>
                  Model metrics trend over the last 6 months
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={metricsChartConfig} className="h-[300px] w-full">
                  <AreaChart data={accuracyOverTime}>
                    <defs>
                      <linearGradient id="fillAccuracy" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-accuracy)" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="var(--color-accuracy)" stopOpacity={0.1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis domain={[80, 100]} tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                    <Area
                      dataKey="accuracy"
                      type="natural"
                      fill="url(#fillAccuracy)"
                      stroke="var(--color-accuracy)"
                      strokeWidth={2}
                    />
                    <Area
                      dataKey="precision"
                      type="natural"
                      fill="transparent"
                      stroke="var(--color-precision)"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                    />
                    <Area
                      dataKey="recall"
                      type="natural"
                      fill="transparent"
                      stroke="var(--color-recall)"
                      strokeWidth={2}
                      strokeDasharray="3 3"
                    />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconTarget className="size-5" />
                  Risk Distribution
                </CardTitle>
                <CardDescription>
                  Prediction distribution by risk level
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={distributionChartConfig} className="h-[300px] w-full">
                  <BarChart data={predictionDistribution} layout="vertical">
                    <CartesianGrid horizontal={false} />
                    <XAxis type="number" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis
                      dataKey="riskLevel"
                      type="category"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      width={80}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-count)" radius={4} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          {/* System Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IconActivity className="size-5" />
                System Alerts
              </CardTitle>
              <CardDescription>Recent model monitoring alerts and events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAlerts.map((alert, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div
                      className={`mt-1 size-2 rounded-full ${
                        alert.severity === "warning"
                          ? "bg-yellow-500"
                          : alert.severity === "success"
                          ? "bg-green-500"
                          : "bg-blue-500"
                      }`}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{alert.message}</p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <IconClock className="size-3" />
                        {alert.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
