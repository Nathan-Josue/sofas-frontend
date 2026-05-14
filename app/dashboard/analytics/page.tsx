"use client"

import * as React from "react"
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconCalendar,
  IconChartBar,
  IconDownload,
  IconTrendingUp,
} from "@tabler/icons-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { AppSidebar } from '@/components/app-sidebar'
import { SiteHeader } from '@/components/site-header'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar'

// Donnees pour le graphique de tendances
const trendData = [
  { month: "Jan", fraudes: 145, reclamations: 2340, taux: 6.2 },
  { month: "Fev", fraudes: 168, reclamations: 2580, taux: 6.5 },
  { month: "Mar", fraudes: 187, reclamations: 2890, taux: 6.5 },
  { month: "Avr", fraudes: 203, reclamations: 3120, taux: 6.5 },
  { month: "Mai", fraudes: 221, reclamations: 3450, taux: 6.4 },
  { month: "Juin", fraudes: 234, reclamations: 3780, taux: 6.2 },
]

// Donnees pour la repartition par type de fraude
const fraudTypeData = [
  { name: "Facturation excessive", value: 35, color: "var(--primary)" },
  { name: "Services fictifs", value: 25, color: "var(--chart-2)" },
  { name: "Duplicatas", value: 20, color: "var(--chart-3)" },
  { name: "Codes errones", value: 12, color: "var(--chart-4)" },
  { name: "Autres", value: 8, color: "var(--chart-5)" },
]

// Donnees par prestataire
const providerData = [
  { name: "Clinique Saint-Louis", fraudes: 45, montant: 234500 },
  { name: "Centre Medical Pasteur", fraudes: 38, montant: 189200 },
  { name: "Hopital de la Vallee", fraudes: 32, montant: 156800 },
  { name: "Diagnostics Riverside", fraudes: 28, montant: 134500 },
  { name: "Groupe Medical Pacific", fraudes: 24, montant: 112300 },
]

const chartConfig = {
  fraudes: {
    label: "Fraudes",
    color: "var(--primary)",
  },
  reclamations: {
    label: "Reclamations",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

export default function AnalyticsPage() {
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
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              {/* En-tete de page */}
              <div className="flex flex-col gap-4 px-4 lg:px-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Analytiques</h1>
                    <p className="text-muted-foreground">
                      Analysez les tendances et performances de detection de fraude
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select defaultValue="6m">
                      <SelectTrigger className="w-40">
                        <IconCalendar className="mr-2 size-4" />
                        <SelectValue placeholder="Periode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7d">7 derniers jours</SelectItem>
                        <SelectItem value="30d">30 derniers jours</SelectItem>
                        <SelectItem value="3m">3 derniers mois</SelectItem>
                        <SelectItem value="6m">6 derniers mois</SelectItem>
                        <SelectItem value="1y">1 an</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm">
                      <IconDownload className="mr-2 size-4" />
                      Exporter
                    </Button>
                  </div>
                </div>
              </div>

              {/* KPIs principaux */}
              <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardDescription>Taux de Detection</CardDescription>
                    <Badge variant="outline" className="text-green-600">
                      <IconArrowUpRight className="mr-1 size-3" />
                      +2,3%
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">94,7%</div>
                    <p className="text-xs text-muted-foreground">
                      vs 92,4% le mois dernier
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardDescription>Faux Positifs</CardDescription>
                    <Badge variant="outline" className="text-green-600">
                      <IconArrowDownRight className="mr-1 size-3" />
                      -0,8%
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">3,2%</div>
                    <p className="text-xs text-muted-foreground">
                      vs 4,0% le mois dernier
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardDescription>Economies Realisees</CardDescription>
                    <Badge variant="outline" className="text-green-600">
                      <IconArrowUpRight className="mr-1 size-3" />
                      +28,5%
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">2,4 M€</div>
                    <p className="text-xs text-muted-foreground">
                      Ce mois-ci
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardDescription>Temps Moyen Traitement</CardDescription>
                    <Badge variant="outline" className="text-green-600">
                      <IconArrowDownRight className="mr-1 size-3" />
                      -15%
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">4,2 min</div>
                    <p className="text-xs text-muted-foreground">
                      vs 4,9 min le mois dernier
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Graphiques */}
              <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 lg:grid-cols-2">
                {/* Tendances mensuelles */}
                <Card>
                  <CardHeader>
                    <CardTitle>Tendances Mensuelles</CardTitle>
                    <CardDescription>
                      Evolution des fraudes detectees sur 6 mois
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-[300px]">
                      <AreaChart data={trendData}>
                        <defs>
                          <linearGradient id="fillFraudes" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.1} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" tickLine={false} axisLine={false} />
                        <YAxis tickLine={false} axisLine={false} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area
                          type="monotone"
                          dataKey="fraudes"
                          stroke="var(--primary)"
                          fill="url(#fillFraudes)"
                        />
                      </AreaChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                {/* Repartition par type */}
                <Card>
                  <CardHeader>
                    <CardTitle>Repartition par Type de Fraude</CardTitle>
                    <CardDescription>
                      Categories de fraudes detectees
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={fraudTypeData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {fraudTypeData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: number) => [`${value}%`, "Part"]}
                          />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Top prestataires */}
              <div className="px-4 lg:px-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Prestataires les Plus Surveilles</CardTitle>
                    <CardDescription>
                      Prestataires avec le plus de cas de fraude detectes
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-[300px]">
                      <BarChart data={providerData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" tickLine={false} axisLine={false} />
                        <YAxis
                          type="category"
                          dataKey="name"
                          tickLine={false}
                          axisLine={false}
                          width={150}
                        />
                        <ChartTooltip
                          content={<ChartTooltipContent />}
                          formatter={(value: number, name: string) => {
                            if (name === "fraudes") return [value, "Cas de fraude"]
                            return [value.toLocaleString("fr-FR") + " €", "Montant"]
                          }}
                        />
                        <Bar dataKey="fraudes" fill="var(--primary)" radius={4} />
                      </BarChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
