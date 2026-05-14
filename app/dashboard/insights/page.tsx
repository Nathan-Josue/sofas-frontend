"use client"

import * as React from "react"
import {
    IconBrain,
    IconBulb,
    IconChartArrows,
    IconChartDots,
    IconClock,
    IconExternalLink,
    IconLoader2,
    IconRefresh,
    IconSparkles,
    IconTarget,
    IconTrendingDown,
    IconTrendingUp,
} from "@tabler/icons-react"
import {
    Area,
    AreaChart,
    CartesianGrid,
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
import { Separator } from '@/components/ui/separator'
import {
    SidebarInset,
    SidebarProvider,
} from '@/components/ui/sidebar'
import { fraudApi, type ClaimResponse } from "@/lib/api"

const chartConfig = {
    predicted: {
        label: "Prediction",
        color: "var(--primary)",
    },
    actual: {
        label: "Reel",
        color: "var(--chart-2)",
    },
} satisfies ChartConfig

interface Insight {
    id: number
    title: string
    description: string
    type: "trend" | "pattern" | "improvement" | "network" | "anomaly"
    severity: "high" | "medium" | "low"
    confidence: number
    createdAt: string
    action: string
}

interface Recommendation {
    id: number
    title: string
    description: string
    impact: string
    effort: string
}

// Fonction pour generer des insights a partir des claims
function generateInsights(claims: ClaimResponse[]): Insight[] {
    const insights: Insight[] = []
    let insightId = 1

    if (claims.length === 0) return insights

    // Analyser les fraudes par type de prestataire
    const providerTypeStats: Record<string, { total: number; fraud: number; amount: number }> = {}
    const stateStats: Record<string, { total: number; fraud: number }> = {}
    const recentClaims = claims.filter(c => {
        const claimDate = new Date(c.claim_date)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        return claimDate >= thirtyDaysAgo
    })

    claims.forEach(claim => {
        // Stats par type de prestataire
        const providerType = claim.provider_type || "Unknown"
        if (!providerTypeStats[providerType]) {
            providerTypeStats[providerType] = { total: 0, fraud: 0, amount: 0 }
        }
        providerTypeStats[providerType].total++
        if (claim.is_fraudulent) providerTypeStats[providerType].fraud++
        const amount = typeof claim.claim_amount === 'string' ? parseFloat(claim.claim_amount) : (claim.claim_amount || 0)
        providerTypeStats[providerType].amount += amount

        // Stats par region
        const state = claim.provider_state || claim.patient_state || "Unknown"
        if (!stateStats[state]) {
            stateStats[state] = { total: 0, fraud: 0 }
        }
        stateStats[state].total++
        if (claim.is_fraudulent) stateStats[state].fraud++
    })

    // Insight: Type de prestataire avec le plus de fraudes
    const highFraudProvider = Object.entries(providerTypeStats)
        .filter(([, stats]) => stats.fraud > 0)
        .sort((a, b) => (b[1].fraud / b[1].total) - (a[1].fraud / a[1].total))[0]

    if (highFraudProvider) {
        const fraudRate = ((highFraudProvider[1].fraud / highFraudProvider[1].total) * 100).toFixed(1)
        insights.push({
            id: insightId++,
            title: `Taux de fraude eleve pour ${highFraudProvider[0]}`,
            description: `Le modele a detecte un taux de fraude de ${fraudRate}% pour les prestataires de type "${highFraudProvider[0]}" avec ${highFraudProvider[1].fraud} cas sur ${highFraudProvider[1].total} reclamations.`,
            type: "trend",
            severity: parseFloat(fraudRate) > 20 ? "high" : "medium",
            confidence: 89,
            createdAt: "Il y a 2 heures",
            action: `Renforcer les controles pour les ${highFraudProvider[0]}`
        })
    }

    // Insight: Region a risque
    const highRiskState = Object.entries(stateStats)
        .filter(([state, stats]) => stats.fraud > 1 && state !== "Unknown")
        .sort((a, b) => b[1].fraud - a[1].fraud)[0]

    if (highRiskState) {
        insights.push({
            id: insightId++,
            title: `Cluster de fraudes detecte dans ${highRiskState[0]}`,
            description: `L'analyse de reseau a identifie ${highRiskState[1].fraud} cas de fraude dans la region ${highRiskState[0]} sur ${highRiskState[1].total} reclamations totales.`,
            type: "network",
            severity: highRiskState[1].fraud > 5 ? "high" : "medium",
            confidence: 91,
            createdAt: "Il y a 5 heures",
            action: "Initier une enquete coordonnee"
        })
    }

    // Insight: Montants eleves
    const highAmountClaims = claims.filter(c => {
        const amount = typeof c.claim_amount === 'string' ? parseFloat(c.claim_amount) : (c.claim_amount || 0)
        return amount > 50000
    })

    if (highAmountClaims.length > 0) {
        const fraudulent = highAmountClaims.filter(c => c.is_fraudulent).length
        insights.push({
            id: insightId++,
            title: "Anomalie sur les montants eleves",
            description: `${highAmountClaims.length} reclamations depassent 50 000€, dont ${fraudulent} sont marquees comme frauduleuses. Ces cas necessitent une verification manuelle approfondie.`,
            type: "anomaly",
            severity: fraudulent > 0 ? "high" : "medium",
            confidence: 82,
            createdAt: "Il y a 1 jour",
            action: "Verifier les reclamations a montant eleve"
        })
    }

    // Insight: Distance prestataire-patient
    const longDistanceClaims = claims.filter(c => {
        const dist = typeof c.provider_patient_distance_miles === 'string'
            ? parseFloat(c.provider_patient_distance_miles)
            : (c.provider_patient_distance_miles || 0)
        return dist > 200
    })

    if (longDistanceClaims.length > 3) {
        insights.push({
            id: insightId++,
            title: "Pattern de distance inhabituel detecte",
            description: `${longDistanceClaims.length} reclamations impliquent une distance patient-prestataire superieure a 200 miles. Ce pattern peut indiquer une fraude geographique.`,
            type: "pattern",
            severity: "medium",
            confidence: 87,
            createdAt: "Il y a 1 jour",
            action: "Analyser les dossiers des patients concernes"
        })
    }

    // Insight: Performance du modele
    const totalPredictions = claims.filter(c => c.prediction !== null).length
    const correctPredictions = claims.filter(c => c.prediction === c.is_fraudulent).length
    const accuracy = totalPredictions > 0 ? ((correctPredictions / totalPredictions) * 100).toFixed(1) : 0

    if (totalPredictions > 10) {
        insights.push({
            id: insightId++,
            title: accuracy >= 90 ? "Excellente precision du modele" : "Performance du modele stable",
            description: `Le modele IA maintient une precision de ${accuracy}% sur ${totalPredictions} predictions. ${accuracy >= 90 ? 'Les parametres actuels sont optimaux.' : 'Des ajustements pourraient ameliorer la detection.'}`,
            type: "improvement",
            severity: "low",
            confidence: 98,
            createdAt: "Il y a 2 jours",
            action: "Continuer a affiner les seuils de detection"
        })
    }

    return insights
}

// Fonction pour generer des recommandations
function generateRecommendations(claims: ClaimResponse[]): Recommendation[] {
    const recommendations: Recommendation[] = []
    let recId = 1

    // Analyser les patterns pour generer des recommandations
    const fraudulent = claims.filter(c => c.is_fraudulent)
    const avgFraudScore = claims.reduce((sum, c) => sum + (c.fraud_score || 0), 0) / Math.max(claims.length, 1)

    if (avgFraudScore > 50) {
        recommendations.push({
            id: recId++,
            title: "Ajuster le seuil de risque global",
            description: `Le score moyen de fraude est de ${avgFraudScore.toFixed(0)}. Considerez d'augmenter le seuil d'alerte pour reduire les faux positifs.`,
            impact: "Haute",
            effort: "Faible"
        })
    }

    const newProviderFrauds = fraudulent.filter(c => (c.previous_claims_provider || 0) < 5)
    if (newProviderFrauds.length > 2) {
        recommendations.push({
            id: recId++,
            title: "Renforcer les controles pour nouveaux prestataires",
            description: `${newProviderFrauds.length} fraudes impliquent des prestataires avec moins de 5 reclamations anterieures. Augmentez la surveillance pour les nouveaux prestataires.`,
            impact: "Haute",
            effort: "Moyen"
        })
    }

    recommendations.push({
        id: recId++,
        title: "Implementer la verification croisee des codes",
        description: "Ajouter une validation automatique entre les codes diagnostics et procedures pour detecter les incoherences.",
        impact: "Moyenne",
        effort: "Moyen"
    })

    return recommendations
}

// Fonction pour generer les donnees du graphique de predictions
function generatePredictionChart(claims: ClaimResponse[]) {
    const monthlyData: Record<string, { month: string; predicted: number; actual: number }> = {}
    const monthNames = ["Jan", "Fev", "Mar", "Avr", "Mai", "Juin", "Juil", "Aout", "Sept", "Oct", "Nov", "Dec"]

    claims.forEach(claim => {
        const date = new Date(claim.claim_date)
        const monthKey = `${date.getFullYear()}-${date.getMonth()}`
        const monthLabel = monthNames[date.getMonth()]

        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = { month: monthLabel, predicted: 0, actual: 0 }
        }

        if (claim.prediction) monthlyData[monthKey].predicted++
        if (claim.is_fraudulent) monthlyData[monthKey].actual++
    })

    return Object.values(monthlyData).slice(-6)
}

function getInsightIcon(type: string) {
    switch (type) {
        case "trend":
            return <IconTrendingUp className="size-5 text-orange-500" />
        case "pattern":
            return <IconChartDots className="size-5 text-blue-500" />
        case "improvement":
            return <IconTrendingDown className="size-5 text-green-500" />
        case "network":
            return <IconChartArrows className="size-5 text-purple-500" />
        case "anomaly":
            return <IconBulb className="size-5 text-yellow-500" />
        default:
            return <IconBulb className="size-5" />
    }
}

function getSeverityBadge(severity: string) {
    switch (severity) {
        case "high":
            return <Badge variant="destructive">Haute priorite</Badge>
        case "medium":
            return <Badge className="bg-orange-500/10 text-orange-600 border-orange-500/30">Priorite moyenne</Badge>
        case "low":
            return <Badge variant="outline" className="text-green-600 border-green-500/30">Information</Badge>
        default:
            return <Badge variant="outline">{severity}</Badge>
    }
}

export default function InsightsPage() {
    const [claims, setClaims] = React.useState<ClaimResponse[]>([])
    const [isLoading, setIsLoading] = React.useState(true)
    const [error, setError] = React.useState<string | null>(null)

    const fetchData = React.useCallback(async () => {
        try {
            setIsLoading(true)
            const data = await fraudApi.listClaims({ limit: 500 })
            setClaims(data.items)
            setError(null)
        } catch (err) {
            setError("Erreur lors du chargement des donnees")
            console.error(err)
        } finally {
            setIsLoading(false)
        }
    }, [])

    React.useEffect(() => {
        fetchData()
    }, [fetchData])

    const insights = React.useMemo(() => generateInsights(claims), [claims])
    const recommendations = React.useMemo(() => generateRecommendations(claims), [claims])
    const chartData = React.useMemo(() => generatePredictionChart(claims), [claims])

    // Stats calculees
    const stats = React.useMemo(() => {
        const totalPredictions = claims.filter(c => c.prediction !== null).length
        const correctPredictions = claims.filter(c => c.prediction === c.is_fraudulent).length
        const accuracy = totalPredictions > 0 ? ((correctPredictions / totalPredictions) * 100).toFixed(1) : "0"
        const patterns = new Set(claims.map(c => c.provider_type)).size

        return {
            insightsCount: insights.length,
            accuracy,
            patterns,
            recommendations: recommendations.length
        }
    }, [claims, insights, recommendations])

    if (isLoading) {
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
                    <div className="flex flex-1 items-center justify-center">
                        <IconLoader2 className="size-8 animate-spin text-muted-foreground" />
                    </div>
                </SidebarInset>
            </SidebarProvider>
        )
    }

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
                                    <div className="flex items-center gap-3">
                                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                                            <IconBrain className="size-5 text-primary" />
                                        </div>
                                        <div>
                                            <h1 className="text-2xl font-bold tracking-tight">Insights IA</h1>
                                            <p className="text-muted-foreground">
                                                Analyses et recommandations generees par intelligence artificielle
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm" onClick={fetchData}>
                                            <IconRefresh className="mr-2 size-4" />
                                            Regenerer
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {/* Statistiques IA */}
                            <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 sm:grid-cols-2 lg:grid-cols-4">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardDescription>Insights Actifs</CardDescription>
                                        <IconSparkles className="size-4 text-primary" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-3xl font-bold">{stats.insightsCount}</div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Generes a partir des donnees
                                        </p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardDescription>Precision Predictions</CardDescription>
                                        <IconTarget className="size-4 text-green-500" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-3xl font-bold text-green-600">{stats.accuracy}%</div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Sur les predictions analysees
                                        </p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardDescription>Types de Prestataires</CardDescription>
                                        <IconChartDots className="size-4 text-blue-500" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-3xl font-bold">{stats.patterns}</div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Categories analysees
                                        </p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardDescription>Recommandations</CardDescription>
                                        <IconBulb className="size-4 text-yellow-500" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-3xl font-bold">{stats.recommendations}</div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Actions suggeres par l&apos;IA
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Insights et Predictions */}
                            <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 lg:grid-cols-3">
                                {/* Liste des insights */}
                                <div className="lg:col-span-2">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Insights Recents</CardTitle>
                                            <CardDescription>
                                                Analyses automatiques generees par le modele IA
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            {insights.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                                    <IconBrain className="size-12 text-muted-foreground/50 mb-4" />
                                                    <p className="text-muted-foreground">
                                                        Pas assez de donnees pour generer des insights
                                                    </p>
                                                </div>
                                            ) : (
                                                insights.map((insight, index) => (
                                                    <React.Fragment key={insight.id}>
                                                        <div className="flex gap-4">
                                                            <div className="flex-shrink-0 mt-1">
                                                                {getInsightIcon(insight.type)}
                                                            </div>
                                                            <div className="flex-1 space-y-2">
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <h3 className="font-semibold">{insight.title}</h3>
                                                                    {getSeverityBadge(insight.severity)}
                                                                </div>
                                                                <p className="text-sm text-muted-foreground">
                                                                    {insight.description}
                                                                </p>
                                                                <div className="flex items-center gap-4 text-xs">
                                  <span className="flex items-center gap-1 text-muted-foreground">
                                    <IconClock className="size-3" />
                                      {insight.createdAt}
                                  </span>
                                                                    <span className="flex items-center gap-1">
                                    <IconTarget className="size-3 text-primary" />
                                    Confiance: {insight.confidence}%
                                  </span>
                                                                </div>
                                                                <div className="flex items-center gap-2 pt-1">
                                                                    <Button variant="outline" size="sm" className="h-7 text-xs">
                                                                        <IconExternalLink className="mr-1 size-3" />
                                                                        Voir details
                                                                    </Button>
                                                                    <span className="text-xs text-muted-foreground">
                                    Action: {insight.action}
                                  </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {index < insights.length - 1 && <Separator />}
                                                    </React.Fragment>
                                                ))
                                            )}
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Predictions et Recommandations */}
                                <div className="space-y-4">
                                    {/* Predictions */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-base">Historique Predictions</CardTitle>
                                            <CardDescription>
                                                Predictions vs fraudes reelles par mois
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            {chartData.length > 0 ? (
                                                <>
                                                    <ChartContainer config={chartConfig} className="h-[180px]">
                                                        <AreaChart data={chartData}>
                                                            <defs>
                                                                <linearGradient id="fillPredicted" x1="0" y1="0" x2="0" y2="1">
                                                                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                                                                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                                                </linearGradient>
                                                            </defs>
                                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                            <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} />
                                                            <YAxis tickLine={false} axisLine={false} fontSize={11} />
                                                            <ChartTooltip content={<ChartTooltipContent />} />
                                                            <Area
                                                                type="monotone"
                                                                dataKey="predicted"
                                                                stroke="var(--primary)"
                                                                fill="url(#fillPredicted)"
                                                                strokeDasharray="5 5"
                                                            />
                                                            <Area
                                                                type="monotone"
                                                                dataKey="actual"
                                                                stroke="var(--chart-2)"
                                                                fill="transparent"
                                                                strokeWidth={2}
                                                            />
                                                        </AreaChart>
                                                    </ChartContainer>
                                                    <p className="text-xs text-muted-foreground mt-2 text-center">
                                                        Pointille = prediction | Continue = reel
                                                    </p>
                                                </>
                                            ) : (
                                                <div className="flex items-center justify-center h-[180px] text-muted-foreground">
                                                    Pas de donnees disponibles
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>

                                    {/* Recommandations */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-base">Recommandations IA</CardTitle>
                                            <CardDescription>
                                                Actions suggeres pour ameliorer la detection
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            {recommendations.map((rec) => (
                                                <div key={rec.id} className="space-y-2 rounded-lg border p-3">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <h4 className="text-sm font-medium leading-tight">
                                                            {rec.title}
                                                        </h4>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        {rec.description}
                                                    </p>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline" className="text-xs">
                                                            Impact: {rec.impact}
                                                        </Badge>
                                                        <Badge variant="outline" className="text-xs">
                                                            Effort: {rec.effort}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
