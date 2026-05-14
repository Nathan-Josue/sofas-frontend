"use client"

import { useEffect, useState } from "react"
import { IconPlus, IconDownload, IconLoader2 } from "@tabler/icons-react"
import Link from "next/link"

import { AppSidebar } from '@/components/app-sidebar'
import { DataTable } from '@/components/data-table'
import { SiteHeader } from '@/components/site-header'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar'
import { fraudApi } from "@/lib/api/client"
import type { ClaimResponse } from "@/lib/api/types"

export default function ClaimsPage() {
  const [claims, setClaims] = useState<ClaimResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    highRisk: 0,
    totalAmount: 0,
  })

  useEffect(() => {
    async function fetchClaims() {
      try {
        setLoading(true)
        const response = await fraudApi.listClaims({ limit: 200 })
        setClaims(response.items)
        
        // Calculer les statistiques
        const highRiskCount = response.items.filter(c => c.risk_level === "high" || c.risk_level === "critical").length
        const totalAmount = response.items.reduce((sum, c) => {
          const amount = typeof c.claim_amount === 'string' ? parseFloat(c.claim_amount) : c.claim_amount
          return sum + (amount || 0)
        }, 0)
        
        setStats({
          total: response.total,
          pending: response.items.filter(c => !c.prediction).length,
          highRisk: highRiskCount,
          totalAmount,
        })
      } catch (err) {
        console.error("Erreur lors du chargement des reclamations:", err)
        setError("Impossible de charger les reclamations")
      } finally {
        setLoading(false)
      }
    }

    fetchClaims()
  }, [])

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
                    <h1 className="text-2xl font-bold tracking-tight">Reclamations</h1>
                    <p className="text-muted-foreground">
                      Gerez et analysez toutes les reclamations d&apos;assurance sante
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <IconDownload className="mr-2 size-4" />
                      Exporter
                    </Button>
                    <Button size="sm" asChild>
                      <Link href="/dashboard/claims/new">
                        <IconPlus className="mr-2 size-4" />
                        Nouvelle Reclamation
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Statistiques rapides */}
              <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total reclamations</CardDescription>
                    <CardTitle className="text-2xl font-bold">
                      {loading ? "-" : stats.total.toLocaleString("fr-FR")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      Dans la base de donnees
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>En attente d&apos;analyse</CardDescription>
                    <CardTitle className="text-2xl font-bold">
                      {loading ? "-" : stats.pending.toLocaleString("fr-FR")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      Non encore traitees
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Risque eleve</CardDescription>
                    <CardTitle className="text-2xl font-bold text-destructive">
                      {loading ? "-" : stats.highRisk.toLocaleString("fr-FR")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      Necessitent une verification
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Montant total</CardDescription>
                    <CardTitle className="text-2xl font-bold">
                      {loading ? "-" : `${(stats.totalAmount / 1000000).toFixed(2)} M€`}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      Valeur des reclamations
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Tableau des reclamations */}
              <div className="px-4 lg:px-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Liste des Reclamations</CardTitle>
                    <CardDescription>
                      Consultez et gerez toutes les reclamations avec analyse IA integree
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    {loading ? (
                      <div className="flex items-center justify-center py-12">
                        <IconLoader2 className="size-8 animate-spin text-muted-foreground" />
                        <span className="ml-2 text-muted-foreground">Chargement des reclamations...</span>
                      </div>
                    ) : error ? (
                      <div className="flex items-center justify-center py-12">
                        <p className="text-destructive">{error}</p>
                      </div>
                    ) : (
                      <DataTable data={claims as unknown as Record<string, unknown>[]} />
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
