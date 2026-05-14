"use client"

import { useEffect, useState } from "react"
import {
  IconPlus,
  IconLoader2,
  IconUser,
  IconShieldCheck,
  IconEye,
  IconUserOff,
  IconTrash,
  IconDotsVertical,
} from "@tabler/icons-react"
import Link from "next/link"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { usersApi } from "@/lib/api/client"
import type { UserResponse } from "@/lib/api/types"
import { AgentForm } from "@/components/forms/agent-form"

function getRoleBadge(role: string) {
  switch (role) {
    case "admin":
      return <Badge variant="default">Admin</Badge>
    case "superviseur":
      return <Badge variant="secondary">Superviseur</Badge>
    case "agent":
      return <Badge variant="outline">Agent</Badge>
    default:
      return <Badge variant="outline">{role}</Badge>
  }
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export default function AgentsPage() {
  const [users, setUsers] = useState<UserResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [stats, setStats] = useState({
    total: 0,
    admins: 0,
    superviseurs: 0,
    agents: 0,
    actifs: 0,
  })

  async function fetchUsers() {
    try {
      setLoading(true)
      const response = await usersApi.list({ limit: 200 })
      setUsers(response.items)

      // Calculer les statistiques
      setStats({
        total: response.total,
        admins: response.items.filter((u) => u.role === "admin").length,
        superviseurs: response.items.filter((u) => u.role === "superviseur").length,
        agents: response.items.filter((u) => u.role === "agent").length,
        actifs: response.items.filter((u) => u.is_active).length,
      })
    } catch (err) {
      console.error("Erreur lors du chargement des utilisateurs:", err)
      setError("Impossible de charger les utilisateurs")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  async function handleDeactivate(userId: string) {
    try {
      await usersApi.deactivate(userId)
      fetchUsers() // Recharger la liste
    } catch (err) {
      console.error("Erreur lors de la desactivation:", err)
    }
  }

  async function handleDelete(userId: string) {
    if (!confirm("Etes-vous sur de vouloir supprimer cet utilisateur ?")) return
    try {
      await usersApi.delete(userId)
      fetchUsers() // Recharger la liste
    } catch (err) {
      console.error("Erreur lors de la suppression:", err)
    }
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
                    <h1 className="text-2xl font-bold tracking-tight">
                      Gestion des Utilisateurs
                    </h1>
                    <p className="text-muted-foreground">
                      Creez et gerez les comptes utilisateurs du systeme
                    </p>
                  </div>
                  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <IconPlus className="mr-2 size-4" />
                        Nouvel Utilisateur
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Creer un nouvel utilisateur</DialogTitle>
                        <DialogDescription>
                          Remplissez les informations pour creer un nouveau compte
                        </DialogDescription>
                      </DialogHeader>
                      <AgentForm
                        onSuccess={() => {
                          setDialogOpen(false)
                          fetchUsers()
                        }}
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {/* Statistiques */}
              <div className="grid grid-cols-2 gap-4 px-4 lg:px-6 sm:grid-cols-4 lg:grid-cols-5">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total</CardDescription>
                    <CardTitle className="text-2xl font-bold">
                      {loading ? "-" : stats.total}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Admins</CardDescription>
                    <CardTitle className="text-2xl font-bold">
                      {loading ? "-" : stats.admins}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Superviseurs</CardDescription>
                    <CardTitle className="text-2xl font-bold">
                      {loading ? "-" : stats.superviseurs}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Agents</CardDescription>
                    <CardTitle className="text-2xl font-bold">
                      {loading ? "-" : stats.agents}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Actifs</CardDescription>
                    <CardTitle className="text-2xl font-bold text-green-600">
                      {loading ? "-" : stats.actifs}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>

              {/* Tableau des utilisateurs */}
              <div className="px-4 lg:px-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Liste des Utilisateurs</CardTitle>
                    <CardDescription>
                      Tous les comptes enregistres dans le systeme
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loading ? (
                      <div className="flex items-center justify-center py-12">
                        <IconLoader2 className="size-8 animate-spin text-muted-foreground" />
                        <span className="ml-2 text-muted-foreground">
                          Chargement des utilisateurs...
                        </span>
                      </div>
                    ) : error ? (
                      <div className="flex items-center justify-center py-12">
                        <p className="text-destructive">{error}</p>
                      </div>
                    ) : users.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12">
                        <IconUser className="size-12 text-muted-foreground/50 mb-4" />
                        <p className="text-muted-foreground">
                          Aucun utilisateur trouve
                        </p>
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Utilisateur</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Cree le</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {users.map((user) => (
                            <TableRow key={user.id}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <div className="flex size-9 items-center justify-center rounded-full bg-muted">
                                    <IconUser className="size-4" />
                                  </div>
                                  <div>
                                    <p className="font-medium">
                                      {user.full_name || user.username}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                      @{user.username}
                                    </p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {user.email}
                              </TableCell>
                              <TableCell>{getRoleBadge(user.role)}</TableCell>
                              <TableCell>
                                {user.is_active ? (
                                  <Badge
                                    variant="outline"
                                    className="border-green-500/50 text-green-600"
                                  >
                                    Actif
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary">Inactif</Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {formatDate(user.created_at)}
                              </TableCell>
                              <TableCell>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                      <IconDotsVertical className="size-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem asChild>
                                      <Link
                                        href={`/dashboard/agents/${user.id}`}
                                      >
                                        <IconEye className="mr-2 size-4" />
                                        Voir Details
                                      </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    {user.is_active ? (
                                      <DropdownMenuItem
                                        onClick={() => handleDeactivate(user.id)}
                                      >
                                        <IconUserOff className="mr-2 size-4" />
                                        Desactiver
                                      </DropdownMenuItem>
                                    ) : (
                                      <DropdownMenuItem>
                                        <IconShieldCheck className="mr-2 size-4" />
                                        Activer
                                      </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem
                                      className="text-destructive"
                                      onClick={() => handleDelete(user.id)}
                                    >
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
