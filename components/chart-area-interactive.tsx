"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { useIsMobile } from '@/hooks/use-mobile'
import {
  Card,
  CardAction,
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
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group'
import type { ClaimResponse } from '@/lib/api/types'

export const description = "Fraud detection analytics chart"

interface ChartDataPoint {
  date: string
  claims: number
  fraudDetected: number
}

interface ChartAreaInteractiveProps {
  claims: ClaimResponse[]
}

const chartConfig = {
  metrics: {
    label: "Metriques Fraude",
  },
  claims: {
    label: "Total Reclamations",
    color: "var(--chart-2)",
  },
  fraudDetected: {
    label: "Fraudes Detectees",
    color: "var(--primary)",
  },
} satisfies ChartConfig

function aggregateClaimsByDate(claims: ClaimResponse[]): ChartDataPoint[] {
  const grouped = claims.reduce((acc, claim) => {
    const date = claim.claim_date?.split('T')[0] || claim.service_date?.split('T')[0]
    if (!date) return acc

    if (!acc[date]) {
      acc[date] = { date, claims: 0, fraudDetected: 0 }
    }
    acc[date].claims += 1
    if (claim.is_fraudulent === true || claim.prediction === true) {
      acc[date].fraudDetected += 1
    }
    return acc
  }, {} as Record<string, ChartDataPoint>)

  return Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date))
}

export function ChartAreaInteractive({ claims }: ChartAreaInteractiveProps) {
  const isMobile = useIsMobile()
  const [timeRange, setTimeRange] = React.useState("90d")

  React.useEffect(() => {
    if (isMobile) {
      setTimeRange("7d")
    }
  }, [isMobile])

  const chartData = React.useMemo(() => aggregateClaimsByDate(claims), [claims])

  const filteredData = React.useMemo(() => {
    if (chartData.length === 0) return []

    const sortedDates = chartData.map(d => new Date(d.date)).sort((a, b) => b.getTime() - a.getTime())
    const referenceDate = sortedDates[0] || new Date()

    let daysToSubtract = 90
    if (timeRange === "30d") {
      daysToSubtract = 30
    } else if (timeRange === "7d") {
      daysToSubtract = 7
    }

    const startDate = new Date(referenceDate)
    startDate.setDate(startDate.getDate() - daysToSubtract)

    return chartData.filter((item) => {
      const date = new Date(item.date)
      return date >= startDate
    })
  }, [chartData, timeRange])

  if (chartData.length === 0) {
    return (
        <Card className="@container/card">
          <CardHeader>
            <CardTitle>Tendances Detection Fraude</CardTitle>
            <CardDescription>
              Aucune donnee disponible pour le graphique
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center h-[250px]">
            <p className="text-muted-foreground">Pas de donnees a afficher</p>
          </CardContent>
        </Card>
    )
  }

  return (
      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Tendances Detection Fraude</CardTitle>
          <CardDescription>
          <span className="hidden @[540px]/card:block">
            Reclamations traitees vs cas de fraude detectes
          </span>
            <span className="@[540px]/card:hidden">Reclamations & Fraudes</span>
          </CardDescription>
          <CardAction>
            <ToggleGroup
                type="single"
                value={timeRange}
                onValueChange={setTimeRange}
                variant="outline"
                className="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex"
            >
              <ToggleGroupItem value="90d">3 derniers mois</ToggleGroupItem>
              <ToggleGroupItem value="30d">30 derniers jours</ToggleGroupItem>
              <ToggleGroupItem value="7d">7 derniers jours</ToggleGroupItem>
            </ToggleGroup>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger
                  className="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
                  size="sm"
                  aria-label="Selectionner une periode"
              >
                <SelectValue placeholder="3 derniers mois" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="90d" className="rounded-lg">
                  3 derniers mois
                </SelectItem>
                <SelectItem value="30d" className="rounded-lg">
                  30 derniers jours
                </SelectItem>
                <SelectItem value="7d" className="rounded-lg">
                  7 derniers jours
                </SelectItem>
              </SelectContent>
            </Select>
          </CardAction>
        </CardHeader>
        <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
          <ChartContainer
              config={chartConfig}
              className="aspect-auto h-[250px] w-full"
          >
            <AreaChart data={filteredData}>
              <defs>
                <linearGradient id="fillClaims" x1="0" y1="0" x2="0" y2="1">
                  <stop
                      offset="5%"
                      stopColor="var(--color-claims)"
                      stopOpacity={0.8}
                  />
                  <stop
                      offset="95%"
                      stopColor="var(--color-claims)"
                      stopOpacity={0.1}
                  />
                </linearGradient>
                <linearGradient id="fillFraud" x1="0" y1="0" x2="0" y2="1">
                  <stop
                      offset="5%"
                      stopColor="var(--color-fraudDetected)"
                      stopOpacity={1.0}
                  />
                  <stop
                      offset="95%"
                      stopColor="var(--color-fraudDetected)"
                      stopOpacity={0.1}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={32}
                  tickFormatter={(value) => {
                    const date = new Date(value)
                    return date.toLocaleDateString("fr-FR", {
                      month: "short",
                      day: "numeric",
                    })
                  }}
              />
              <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                        labelFormatter={(value) => {
                          return new Date(value).toLocaleDateString("fr-FR", {
                            month: "short",
                            day: "numeric",
                          })
                        }}
                        indicator="dot"
                    />
                  }
              />
              <Area
                  dataKey="claims"
                  type="natural"
                  fill="url(#fillClaims)"
                  stroke="var(--color-claims)"
                  stackId="a"
              />
              <Area
                  dataKey="fraudDetected"
                  type="natural"
                  fill="url(#fillFraud)"
                  stroke="var(--color-fraudDetected)"
                  stackId="b"
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
  )
}
