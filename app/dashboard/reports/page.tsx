import {
  IconCalendar,
  IconChartBar,
  IconClock,
  IconDownload,
  IconEye,
  IconFileAnalytics,
  IconFilePlus,
  IconFileText,
  IconMail,
  IconRefresh,
  IconTrash,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { IconDotsVertical } from "@tabler/icons-react"

const reportsData = [
  {
    id: 1,
    name: "Rapport Mensuel Fraudes - Juin 2024",
    type: "Mensuel",
    createdAt: "01 Juil 2024",
    status: "Genere",
    size: "2.4 MB",
    icon: IconChartBar,
  },
  {
    id: 2,
    name: "Analyse Prestataires a Risque",
    type: "Ad-hoc",
    createdAt: "28 Juin 2024",
    status: "Genere",
    size: "1.8 MB",
    icon: IconFileAnalytics,
  },
  {
    id: 3,
    name: "Rapport Hebdomadaire - Semaine 26",
    type: "Hebdomadaire",
    createdAt: "30 Juin 2024",
    status: "Genere",
    size: "856 KB",
    icon: IconFileText,
  },
  {
    id: 4,
    name: "Audit Detection IA - Q2 2024",
    type: "Trimestriel",
    createdAt: "30 Juin 2024",
    status: "En cours",
    size: "-",
    icon: IconChartBar,
  },
  {
    id: 5,
    name: "Rapport Conformite RGPD",
    type: "Ad-hoc",
    createdAt: "25 Juin 2024",
    status: "Genere",
    size: "1.2 MB",
    icon: IconFileText,
  },
  {
    id: 6,
    name: "Statistiques Performance Modele",
    type: "Mensuel",
    createdAt: "01 Juin 2024",
    status: "Genere",
    size: "3.1 MB",
    icon: IconChartBar,
  },
]

const scheduledReports = [
  {
    id: 1,
    name: "Rapport Quotidien Alertes",
    frequency: "Quotidien",
    nextRun: "Demain 06:00",
    recipients: 3,
  },
  {
    id: 2,
    name: "Resume Hebdomadaire",
    frequency: "Hebdomadaire",
    nextRun: "Lun 08:00",
    recipients: 5,
  },
  {
    id: 3,
    name: "Rapport Mensuel Complet",
    frequency: "Mensuel",
    nextRun: "01 Aout 2024",
    recipients: 12,
  },
]

function getStatusBadge(status: string) {
  switch (status) {
    case "Genere":
      return (
        <Badge variant="outline" className="border-green-500/50 text-green-600 dark:text-green-400 font-medium">
          Genere
        </Badge>
      )
    case "En cours":
      return (
        <Badge variant="outline" className="border-primary/50 text-primary font-medium">
          En cours
        </Badge>
      )
    case "Erreur":
      return (
        <Badge variant="destructive" className="font-medium">
          Erreur
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default function ReportsPage() {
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
                    <h1 className="text-2xl font-bold tracking-tight">Rapports</h1>
                    <p className="text-muted-foreground">
                      Generez et gerez les rapports de detection de fraude
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <IconCalendar className="mr-2 size-4" />
                      Planifier
                    </Button>
                    <Button size="sm">
                      <IconFilePlus className="mr-2 size-4" />
                      Nouveau Rapport
                    </Button>
                  </div>
                </div>
              </div>

              {/* Statistiques rapides */}
              <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Rapports ce mois</CardDescription>
                    <CardTitle className="text-2xl font-bold">24</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      +8 par rapport au mois dernier
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Rapports planifies</CardDescription>
                    <CardTitle className="text-2xl font-bold">12</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      3 actifs cette semaine
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Destinataires totaux</CardDescription>
                    <CardTitle className="text-2xl font-bold">47</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      Equipes et externes
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Stockage utilise</CardDescription>
                    <CardTitle className="text-2xl font-bold">2.4 GB</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      Sur 10 GB disponibles
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 lg:grid-cols-3">
                {/* Rapports recents */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle>Rapports Recents</CardTitle>
                        <CardDescription>
                          Derniers rapports generes
                        </CardDescription>
                      </div>
                      <Select defaultValue="all">
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous</SelectItem>
                          <SelectItem value="monthly">Mensuel</SelectItem>
                          <SelectItem value="weekly">Hebdo</SelectItem>
                          <SelectItem value="adhoc">Ad-hoc</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Rapport</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Taille</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {reportsData.map((report) => (
                            <TableRow key={report.id}>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <report.icon className="size-4 text-muted-foreground" />
                                  <span className="font-medium">{report.name}</span>
                                </div>
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {report.type}
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {report.createdAt}
                              </TableCell>
                              <TableCell>{getStatusBadge(report.status)}</TableCell>
                              <TableCell className="text-muted-foreground">
                                {report.size}
                              </TableCell>
                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                      <IconDotsVertical className="size-4" />
                                      <span className="sr-only">Actions</span>
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem>
                                      <IconEye className="mr-2 size-4" />
                                      Visualiser
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <IconDownload className="mr-2 size-4" />
                                      Telecharger
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <IconMail className="mr-2 size-4" />
                                      Envoyer
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className="text-destructive">
                                      <IconTrash className="mr-2 size-4" />
                                      Supprimer
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </div>

                {/* Rapports planifies */}
                <Card>
                  <CardHeader>
                    <CardTitle>Rapports Planifies</CardTitle>
                    <CardDescription>
                      Prochaines generations automatiques
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {scheduledReports.map((report) => (
                      <div
                        key={report.id}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div className="space-y-1">
                          <p className="text-sm font-medium">{report.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <IconClock className="size-3" />
                            {report.nextRun}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {report.frequency}
                          </Badge>
                          <Button variant="ghost" size="icon" className="size-8">
                            <IconRefresh className="size-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full" size="sm">
                      <IconCalendar className="mr-2 size-4" />
                      Voir tous les planifies
                    </Button>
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
