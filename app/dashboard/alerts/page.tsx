"use client"

import * as React from "react"
import Link from "next/link"
import {
  IconAlertTriangle,
  IconBell,
  IconCheck,
  IconClock,
  IconEye,
  IconFilter,
  IconLoader2,
  IconShieldCheck,
} from "@tabler/icons-react"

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { fraudApi, type AlertResponse } from "@/lib/api"

function getSeverityBadge(severity: string) {
  const severityLower = severity.toLowerCase()
  switch (severityLower) {
    case "critical":
    case "critique":
      return (
          <Badge variant="destructive" className="font-medium">
            <IconAlertTriangle className="mr-1 size-3" />
            Critique
          </Badge>
      )
    case "high":
    case "eleve":
      return (
          <Badge variant="outline" className="border-orange-500/50 text-orange-600 dark:text-orange-400 font-medium">
            Eleve
          </Badge>
      )
    case "medium":
    case "moyen":
      return (
          <Badge variant="outline" className="border-yellow-500/50 text-yellow-600 dark:text-yellow-400 font-medium">
            Moyen
          </Badge>
      )
    case "low":
    case "faible":
      return (
          <Badge variant="outline" className="border-green-500/50 text-green-600 dark:text-green-400 font-medium">
            Faible
          </Badge>
      )
    default:
      return <Badge variant="outline">{severity}</Badge>
  }
}

function getStatusBadge(status: string) {
  const statusLower = status.toLowerCase()
  switch (statusLower) {
    case "open":
    case "ouvert":
      return (
          <Badge variant="default" className="font-medium">
            <IconBell className="mr-1 size-3" />
            Ouvert
          </Badge>
      )
    case "in_progress":
    case "en_cours":
      return (
          <Badge variant="outline" className="border-primary/50 text-primary font-medium">
            <IconClock className="mr-1 size-3" />
            En cours
          </Badge>
      )
    case "closed":
    case "ferme":
      return (
          <Badge variant="outline" className="border-green-500/50 text-green-600 dark:text-green-400 font-medium">
            <IconCheck className="mr-1 size-3" />
            Ferme
          </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 60) return `Il y a ${diffMins} min`
  if (diffHours < 24) return `Il y a ${diffHours}h`
  return `Il y a ${diffDays}j`
}

function getAlertTypeLabel(alertType: string): { title: string; description: string } {
  const types: Record<string, { title: string; description: string }> = {
    "HIGH_FRAUD_SCORE": {
      title: "Score de fraude eleve",
      description: "Le modele IA a detecte un risque de fraude significatif"
    },
    "ANOMALY_DETECTED": {
      title: "Anomalie detectee",
      description: "Pattern de facturation inhabituel identifie"
    },
    "DUPLICATE_CLAIM": {
      title: "Duplicata potentiel",
      description: "Reclamation similaire deja soumise recemment"
    },
    "HIGH_AMOUNT": {
      title: "Montant anormalement eleve",
      description: "Le montant depasse les seuils habituels"
    },
    "SUSPICIOUS_PATTERN": {
      title: "Schema suspect detecte",
      description: "Pattern de comportement suspect identifie"
    },
  }
  return types[alertType] || { title: alertType, description: "Alerte generee par le systeme" }
}

export default function AlertsPage() {
  const [alerts, setAlerts] = React.useState<AlertResponse[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState("all")
  const [closingAlertId, setClosingAlertId] = React.useState<number | null>(null)

  const fetchAlerts = React.useCallback(async () => {
    try {
      setIsLoading(true)
      const data = await fraudApi.listAlerts({ limit: 100 })
      setAlerts(data)
      setError(null)
    } catch (err) {
      setError("Erreur lors du chargement des alertes")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    fetchAlerts()
  }, [fetchAlerts])

  const handleCloseAlert = async (alertId: number) => {
    try {
      setClosingAlertId(alertId)
      await fraudApi.closeAlert(alertId)
      await fetchAlerts()
    } catch (err) {
      console.error("Erreur lors de la fermeture de l'alerte:", err)
    } finally {
      setClosingAlertId(null)
    }
  }

  // Filtrer les alertes
  const filteredAlerts = React.useMemo(() => {
    if (filter === "all") return alerts
    if (filter === "open") return alerts.filter(a => a.status.toLowerCase() === "open")
    if (filter === "critical") return alerts.filter(a => a.severity.toLowerCase() === "critical")
    if (filter === "high") return alerts.filter(a => a.severity.toLowerCase() === "high")
    return alerts
  }, [alerts, filter])

  // Calculer les statistiques
  const stats = React.useMemo(() => {
    const critical = alerts.filter(a => a.severity.toLowerCase() === "critical").length
    const high = alerts.filter(a => a.severity.toLowerCase() === "high").length
    const open = alerts.filter(a => a.status.toLowerCase() === "open").length
    const closed = alerts.filter(a => a.status.toLowerCase() === "closed").length
    return { critical, high, open, closed, total: alerts.length }
  }, [alerts])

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
                      <h1 className="text-2xl font-bold tracking-tight">Alertes Fraude</h1>
                      <p className="text-muted-foreground">
                        Surveillez et traitez les alertes de fraude detectees par l&apos;IA
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select value={filter} onValueChange={setFilter}>
                        <SelectTrigger className="w-40">
                          <IconFilter className="mr-2 size-4" />
                          <SelectValue placeholder="Filtrer" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Toutes</SelectItem>
                          <SelectItem value="open">Ouvertes</SelectItem>
                          <SelectItem value="critical">Critiques</SelectItem>
                          <SelectItem value="high">Elevees</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" size="sm" onClick={fetchAlerts}>
                        <IconCheck className="mr-2 size-4" />
                        Actualiser
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Statistiques alertes */}
                <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 sm:grid-cols-2 lg:grid-cols-4">
                  <Card className="border-red-200 dark:border-red-900/50">
                    <CardHeader className="pb-2">
                      <CardDescription>Alertes Critiques</CardDescription>
                      <CardTitle className="text-2xl font-bold text-red-600 dark:text-red-400">
                        {isLoading ? "-" : stats.critical}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        Requierent une attention immediate
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="border-orange-200 dark:border-orange-900/50">
                    <CardHeader className="pb-2">
                      <CardDescription>Alertes Elevees</CardDescription>
                      <CardTitle className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                        {isLoading ? "-" : stats.high}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        A traiter en priorite
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Ouvertes</CardDescription>
                      <CardTitle className="text-2xl font-bold">
                        {isLoading ? "-" : stats.open}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        Sur {stats.total} alertes totales
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Fermees</CardDescription>
                      <CardTitle className="text-2xl font-bold">
                        {isLoading ? "-" : stats.closed}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        Alertes traitees
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Liste des alertes */}
                <div className="px-4 lg:px-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Alertes Recentes</CardTitle>
                      <CardDescription>
                        Dernieres alertes detectees par le systeme d&apos;IA
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? (
                          <div className="flex items-center justify-center py-12">
                            <IconLoader2 className="size-8 animate-spin text-muted-foreground" />
                          </div>
                      ) : error ? (
                          <div className="flex flex-col items-center justify-center py-12 text-center">
                            <IconAlertTriangle className="size-12 text-destructive mb-4" />
                            <p className="text-muted-foreground">{error}</p>
                            <Button variant="outline" size="sm" className="mt-4" onClick={fetchAlerts}>
                              Reessayer
                            </Button>
                          </div>
                      ) : filteredAlerts.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-12 text-center">
                            <IconShieldCheck className="size-12 text-green-500 mb-4" />
                            <p className="text-muted-foreground">Aucune alerte a afficher</p>
                          </div>
                      ) : (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Severite</TableHead>
                                <TableHead>Alerte</TableHead>
                                <TableHead>Reclamation</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {filteredAlerts.map((alert) => {
                                const alertInfo = getAlertTypeLabel(alert.alert_type)
                                return (
                                    <TableRow key={alert.id}>
                                      <TableCell>{getSeverityBadge(alert.severity)}</TableCell>
                                      <TableCell>
                                        <div className="flex flex-col">
                                          <span className="font-medium">{alertInfo.title}</span>
                                          <span className="text-sm text-muted-foreground">
                                      {alertInfo.description}
                                    </span>
                                        </div>
                                      </TableCell>
                                      <TableCell>
                                        <Link
                                            href={`/dashboard/claims/${alert.claim_id}`}
                                            className="font-mono text-sm text-primary hover:underline"
                                        >
                                          #{alert.claim_id}
                                        </Link>
                                      </TableCell>
                                      <TableCell className="text-muted-foreground">
                                        {formatTimeAgo(alert.created_at)}
                                      </TableCell>
                                      <TableCell>{getStatusBadge(alert.status)}</TableCell>
                                      <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                          <Button variant="ghost" size="icon" asChild>
                                            <Link href={`/dashboard/claims/${alert.claim_id}`}>
                                              <IconEye className="size-4" />
                                              <span className="sr-only">Voir</span>
                                            </Link>
                                          </Button>
                                          {alert.status.toLowerCase() !== "closed" && (
                                              <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  onClick={() => handleCloseAlert(alert.id)}
                                                  disabled={closingAlertId === alert.id}
                                              >
                                                {closingAlertId === alert.id ? (
                                                    <IconLoader2 className="size-4 animate-spin" />
                                                ) : (
                                                    <IconShieldCheck className="size-4" />
                                                )}
                                                <span className="sr-only">Fermer</span>
                                              </Button>
                                          )}
                                        </div>
                                      </TableCell>
                                    </TableRow>
                                )
                              })}
                            </TableBody>
                          </Table>
                      )}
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
