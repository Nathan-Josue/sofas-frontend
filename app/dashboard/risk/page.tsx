"use client"

import * as React from "react"
import {
    IconAlertTriangle,
    IconArrowDown,
    IconArrowUp,
    IconBuilding,
    IconChartDonut,
    IconFilter,
    IconLoader2,
    IconMapPin,
    IconRefresh,
    IconShieldCheck,
    IconTrendingUp,
    IconUser,
} from "@tabler/icons-react"
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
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
import { Progress } from '@/components/ui/progress'
import {
    SidebarInset,
    SidebarProvider,
} from '@/components/ui/sidebar'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { fraudApi, type ClaimResponse } from "@/lib/api"

const chartConfig = {
    score: {
        label: "Score",
        color: "var(--primary)",
    },
} satisfies ChartConfig

function getRiskBadge(status: string) {
    const statusLower = status?.toLowerCase() || ""
    switch (statusLower) {
        case "critical":
        case "critique":
            return (
                <Badge variant="destructive" className="font-medium">
                    Critique
                </Badge>
            )
        case "high":
        case "eleve":
            return (
                <Badge className="bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30 font-medium">
                    Eleve
                </Badge>
            )
        case "medium":
        case "moyen":
            return (
                <Badge className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30 font-medium">
                    Moyen
                </Badge>
            )
        default:
            return (
                <Badge variant="outline" className="border-green-500/50 text-green-600 font-medium">
                    Faible
                </Badge>
            )
    }
}

// Fonction pour calculer les statistiques de risque a partir des claims
function calculateRiskStats(claims: ClaimResponse[]) {
    // Distribution des risques
    const riskLevels = { critical: 0, high: 0, medium: 0, low: 0 }
    let totalFraudScore = 0
    let fraudScoreCount = 0

    // Stats par prestataire
    const providerStats: Record<number, {
        hospital_id: number
        provider_type: string
        totalAmount: number
        fraudCount: number
        claimCount: number
        avgScore: number
        scores: number[]
    }> = {}

    // Stats par region/state
    const stateStats: Record<string, {
        state: string
        totalScore: number
        claimCount: number
        fraudCount: number
    }> = {}

    claims.forEach(claim => {
        // Distribution par niveau de risque
        const riskLevel = claim.risk_level?.toLowerCase() || "low"
        if (riskLevel === "critical") riskLevels.critical++
        else if (riskLevel === "high") riskLevels.high++
        else if (riskLevel === "medium") riskLevels.medium++
        else riskLevels.low++

        // Score de fraude moyen
        if (claim.fraud_score != null) {
            totalFraudScore += claim.fraud_score
            fraudScoreCount++
        }

        // Stats par prestataire
        const hospitalId = claim.hospital_id
        if (!providerStats[hospitalId]) {
            providerStats[hospitalId] = {
                hospital_id: hospitalId,
                provider_type: claim.provider_type || "Unknown",
                totalAmount: 0,
                fraudCount: 0,
                claimCount: 0,
                avgScore: 0,
                scores: []
            }
        }
        providerStats[hospitalId].claimCount++
        const amount = typeof claim.claim_amount === 'string' ? parseFloat(claim.claim_amount) : (claim.claim_amount || 0)
        providerStats[hospitalId].totalAmount += amount
        if (claim.is_fraudulent) providerStats[hospitalId].fraudCount++
        if (claim.fraud_score != null) providerStats[hospitalId].scores.push(claim.fraud_score)

        // Stats par region
        const state = claim.provider_state || claim.patient_state || "Inconnu"
        if (!stateStats[state]) {
            stateStats[state] = { state, totalScore: 0, claimCount: 0, fraudCount: 0 }
        }
        stateStats[state].claimCount++
        if (claim.fraud_score != null) stateStats[state].totalScore += claim.fraud_score
        if (claim.is_fraudulent) stateStats[state].fraudCount++
    })

    // Calculer les moyennes pour les prestataires
    Object.values(providerStats).forEach(p => {
        p.avgScore = p.scores.length > 0 ? p.scores.reduce((a, b) => a + b, 0) / p.scores.length : 0
    })

    // Top prestataires a risque
    const highRiskProviders = Object.values(providerStats)
        .filter(p => p.avgScore > 50 || p.fraudCount > 0)
        .sort((a, b) => b.avgScore - a.avgScore)
        .slice(0, 5)
        .map(p => ({
            id: p.hospital_id,
            name: `Prestataire #${p.hospital_id}`,
            type: p.provider_type,
            score: Math.round(p.avgScore),
            alerts: p.fraudCount,
            amount: p.totalAmount,
            status: p.avgScore >= 80 ? "Critique" : p.avgScore >= 60 ? "Eleve" : "Moyen"
        }))

    // Regions avec le plus de risque
    const regionRiskData = Object.values(stateStats)
        .map(s => ({
            region: s.state,
            score: s.claimCount > 0 ? Math.round(s.totalScore / s.claimCount) : 0,
            claims: s.claimCount,
            trend: s.fraudCount > 2 ? "up" : s.fraudCount > 0 ? "stable" : "down"
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)

    // Facteurs de risque (calcules a partir des patterns)
    const riskFactors = [
        {
            factor: "Montant inhabituel",
            weight: claims.filter(c => {
                const amount = typeof c.claim_amount === 'string' ? parseFloat(c.claim_amount) : (c.claim_amount || 0)
                return amount > 10000
            }).length,
            occurrences: claims.filter(c => {
                const amount = typeof c.claim_amount === 'string' ? parseFloat(c.claim_amount) : (c.claim_amount || 0)
                return amount > 10000
            }).length
        },
        {
            factor: "Distance prestataire",
            weight: claims.filter(c => {
                const dist = typeof c.provider_patient_distance_miles === 'string'
                    ? parseFloat(c.provider_patient_distance_miles)
                    : (c.provider_patient_distance_miles || 0)
                return dist > 100
            }).length,
            occurrences: claims.filter(c => {
                const dist = typeof c.provider_patient_distance_miles === 'string'
                    ? parseFloat(c.provider_patient_distance_miles)
                    : (c.provider_patient_distance_miles || 0)
                return dist > 100
            }).length
        },
        {
            factor: "Soumission tardive",
            weight: claims.filter(c => c.claim_submitted_late).length,
            occurrences: claims.filter(c => c.claim_submitted_late).length
        },
        {
            factor: "Sejour prolonge",
            weight: claims.filter(c => (c.length_of_stay_days || 0) > 14).length,
            occurrences: claims.filter(c => (c.length_of_stay_days || 0) > 14).length
        },
        {
            factor: "Procedures multiples",
            weight: claims.filter(c => (c.number_of_procedures || 0) > 5).length,
            occurrences: claims.filter(c => (c.number_of_procedures || 0) > 5).length
        },
    ].map(f => ({
        ...f,
        weight: Math.min(100, Math.round((f.weight / Math.max(claims.length, 1)) * 100 * 3))
    })).sort((a, b) => b.weight - a.weight)

    return {
        riskDistribution: [
            { name: "Critique", value: riskLevels.critical, color: "#ef4444" },
            { name: "Eleve", value: riskLevels.high, color: "#f97316" },
            { name: "Moyen", value: riskLevels.medium, color: "#eab308" },
            { name: "Faible", value: riskLevels.low, color: "#22c55e" },
        ],
        globalRiskScore: fraudScoreCount > 0 ? Math.round(totalFraudScore / fraudScoreCount) : 0,
        criticalAlerts: riskLevels.critical + riskLevels.high,
        watchedProviders: Object.keys(providerStats).length,
        riskyPatients: claims.filter(c => c.is_fraudulent).length,
        highRiskProviders,
        regionRiskData,
        riskFactors
    }
}

export default function RiskAnalysisPage() {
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

    const stats = React.useMemo(() => calculateRiskStats(claims), [claims])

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
                                    <div>
                                        <h1 className="text-2xl font-bold tracking-tight">Analyse des Risques</h1>
                                        <p className="text-muted-foreground">
                                            Evaluez et surveillez les niveaux de risque de fraude
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm" onClick={fetchData}>
                                            <IconRefresh className="mr-2 size-4" />
                                            Actualiser
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="px-4 lg:px-6">
                                    <Card className="border-destructive">
                                        <CardContent className="flex items-center gap-2 py-4">
                                            <IconAlertTriangle className="size-5 text-destructive" />
                                            <span>{error}</span>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            {/* Statistiques globales */}
                            <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 sm:grid-cols-2 lg:grid-cols-4">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardDescription>Score Risque Global</CardDescription>
                                        <IconShieldCheck className="size-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className={`text-3xl font-bold ${stats.globalRiskScore >= 70 ? 'text-red-500' : stats.globalRiskScore >= 50 ? 'text-orange-500' : 'text-green-500'}`}>
                                            {stats.globalRiskScore}
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Sur une echelle de 0 a 100
                                        </p>
                                        <Progress value={stats.globalRiskScore} className="mt-2 h-2" />
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardDescription>Alertes Critiques/Elevees</CardDescription>
                                        <IconAlertTriangle className="size-4 text-red-500" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-3xl font-bold text-red-500">{stats.criticalAlerts}</div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Requierent une attention immediate
                                        </p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardDescription>Prestataires Analyses</CardDescription>
                                        <IconBuilding className="size-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-3xl font-bold">{stats.watchedProviders}</div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Dans la base de donnees
                                        </p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardDescription>Fraudes Detectees</CardDescription>
                                        <IconUser className="size-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-3xl font-bold">{stats.riskyPatients}</div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Reclamations frauduleuses
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Distribution et facteurs */}
                            <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 lg:grid-cols-2">
                                {/* Distribution des risques */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <IconChartDonut className="size-5" />
                                            Distribution des Niveaux de Risque
                                        </CardTitle>
                                        <CardDescription>
                                            Repartition des reclamations par niveau de risque
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="h-[280px]">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={stats.riskDistribution}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={60}
                                                        outerRadius={100}
                                                        paddingAngle={2}
                                                        dataKey="value"
                                                        label={({ name, value }) => `${name}: ${value}`}
                                                    >
                                                        {stats.riskDistribution.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                        <div className="mt-4 grid grid-cols-2 gap-2">
                                            {stats.riskDistribution.map((item) => (
                                                <div key={item.name} className="flex items-center gap-2">
                                                    <div
                                                        className="size-3 rounded-full"
                                                        style={{ backgroundColor: item.color }}
                                                    />
                                                    <span className="text-sm text-muted-foreground">
                            {item.name}: {item.value}
                          </span>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Facteurs de risque */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <IconTrendingUp className="size-5" />
                                            Principaux Facteurs de Risque
                                        </CardTitle>
                                        <CardDescription>
                                            Elements contribuant le plus au score de risque
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {stats.riskFactors.map((factor) => (
                                            <div key={factor.factor} className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm font-medium">{factor.factor}</span>
                                                    <span className="text-sm text-muted-foreground">
                            {factor.weight}% - {factor.occurrences} cas
                          </span>
                                                </div>
                                                <Progress value={factor.weight} className="h-2" />
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Risque par region */}
                            {stats.regionRiskData.length > 0 && (
                                <div className="px-4 lg:px-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <IconMapPin className="size-5" />
                                                Analyse par Region
                                            </CardTitle>
                                            <CardDescription>
                                                Score de risque par zone geographique
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <ChartContainer config={chartConfig} className="h-[250px]">
                                                <BarChart data={stats.regionRiskData} layout="vertical">
                                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                                    <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} />
                                                    <YAxis
                                                        type="category"
                                                        dataKey="region"
                                                        tickLine={false}
                                                        axisLine={false}
                                                        width={100}
                                                    />
                                                    <ChartTooltip content={<ChartTooltipContent />} />
                                                    <Bar dataKey="score" radius={4}>
                                                        {stats.regionRiskData.map((entry, index) => (
                                                            <Cell
                                                                key={`cell-${index}`}
                                                                fill={
                                                                    entry.score >= 70
                                                                        ? "#ef4444"
                                                                        : entry.score >= 50
                                                                            ? "#f97316"
                                                                            : "#22c55e"
                                                                }
                                                            />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            </ChartContainer>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            {/* Prestataires a haut risque */}
                            {stats.highRiskProviders.length > 0 && (
                                <div className="px-4 lg:px-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Prestataires a Haut Risque</CardTitle>
                                            <CardDescription>
                                                Prestataires necessitant une surveillance prioritaire
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Prestataire</TableHead>
                                                        <TableHead>Type</TableHead>
                                                        <TableHead>Score</TableHead>
                                                        <TableHead>Fraudes</TableHead>
                                                        <TableHead>Montant Total</TableHead>
                                                        <TableHead>Statut</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {stats.highRiskProviders.map((provider) => (
                                                        <TableRow key={provider.id}>
                                                            <TableCell className="font-medium">
                                                                {provider.name}
                                                            </TableCell>
                                                            <TableCell className="text-muted-foreground">
                                                                {provider.type}
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-mono font-bold">{provider.score}</span>
                                                                    <Progress
                                                                        value={provider.score}
                                                                        className="h-2 w-16"
                                                                    />
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>{provider.alerts}</TableCell>
                                                            <TableCell className="font-mono">
                                                                {provider.amount.toLocaleString("fr-FR")} €
                                                            </TableCell>
                                                            <TableCell>{getRiskBadge(provider.status)}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
