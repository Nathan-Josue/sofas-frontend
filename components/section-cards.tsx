import { IconAlertTriangle, IconTarget, IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"

import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface DashboardStats {
  totalClaims: number
  fraudDetected: number
  pendingReview: number
  totalSavings: number
  claimsTrend: number
  fraudTrend: number
}

interface SectionCardsProps {
  stats: DashboardStats
}

function formatCurrency(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)} M€`
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(0)} K€`
  }
  return `${value.toLocaleString("fr-FR")} €`
}

export function SectionCards({ stats }: SectionCardsProps) {
  const precisionDetection = stats.totalClaims > 0
      ? ((stats.fraudDetected / stats.totalClaims) * 100).toFixed(1)
      : "0.0"

  return (
      <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Total Reclamations</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {stats.totalClaims.toLocaleString("fr-FR")}
            </CardTitle>
            <CardAction>
              <Badge variant="outline">
                {stats.claimsTrend >= 0 ? <IconTrendingUp /> : <IconTrendingDown />}
                {stats.claimsTrend >= 0 ? "+" : ""}{stats.claimsTrend}%
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Traitees ce mois-ci <IconTrendingUp className="size-4" />
            </div>
            <div className="text-muted-foreground">
              {stats.pendingReview} en attente de revision
            </div>
          </CardFooter>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Fraudes Detectees</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {stats.fraudDetected.toLocaleString("fr-FR")}
            </CardTitle>
            <CardAction>
              <Badge variant="outline" className="text-destructive border-destructive/30">
                <IconAlertTriangle className="text-destructive" />
                {stats.fraudTrend >= 0 ? "+" : ""}{stats.fraudTrend}%
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Cas critiques : {stats.pendingReview} <IconAlertTriangle className="size-4 text-destructive" />
            </div>
            <div className="text-muted-foreground">
              Revision immediate requise
            </div>
          </CardFooter>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Taux de Fraude</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {precisionDetection}%
            </CardTitle>
            <CardAction>
              <Badge variant="outline">
                <IconTarget />
                Detection
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Ratio fraudes / reclamations <IconTarget className="size-4" />
            </div>
            <div className="text-muted-foreground">Base sur les donnees actuelles</div>
          </CardFooter>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Montant Fraudes</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {formatCurrency(stats.totalSavings)}
            </CardTitle>
            <CardAction>
              <Badge variant="outline">
                <IconTrendingUp />
                Detecte
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Fraudes identifiees <IconTrendingUp className="size-4" />
            </div>
            <div className="text-muted-foreground">Economies potentielles</div>
          </CardFooter>
        </Card>
      </div>
  )
}
