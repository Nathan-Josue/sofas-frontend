"use client"

import * as React from "react"
import { AppSidebar } from '@/components/app-sidebar'
import { ChartAreaInteractive } from '@/components/chart-area-interactive'
import { DataTable } from '@/components/data-table'
import { SectionCards } from '@/components/section-cards'
import { SiteHeader } from '@/components/site-header'
import {
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar'
import { Spinner } from '@/components/ui/spinner'
import { fraudApi } from '@/lib/api'
import type { ClaimResponse } from '@/lib/api/types'

interface DashboardStats {
  totalClaims: number
  fraudDetected: number
  pendingReview: number
  totalSavings: number
  claimsTrend: number
  fraudTrend: number
}

export default function Page() {
  const [claims, setClaims] = React.useState<ClaimResponse[]>([])
  const [stats, setStats] = React.useState<DashboardStats>({
    totalClaims: 0,
    fraudDetected: 0,
    pendingReview: 0,
    totalSavings: 0,
    claimsTrend: 0,
    fraudTrend: 0,
  })
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true)
        const response = await fraudApi.listClaims({ limit: 100 })
        const claimsData = response.items || []
        setClaims(claimsData)

        // Calculer les statistiques a partir des donnees
        const totalClaims = response.total || claimsData.length
        const fraudDetected = claimsData.filter(c => c.is_fraudulent === true || c.prediction === true).length
        const pendingReview = claimsData.filter(c => c.risk_level === 'high' || c.risk_level === 'critical').length

        // Calculer les economies (somme des montants des fraudes detectees)
        const totalSavings = claimsData
            .filter(c => c.is_fraudulent === true || c.prediction === true)
            .reduce((sum, c) => {
              const amount = typeof c.claim_amount === 'string' ? parseFloat(c.claim_amount) : c.claim_amount
              return sum + (amount || 0)
            }, 0)

        setStats({
          totalClaims,
          fraudDetected,
          pendingReview,
          totalSavings,
          claimsTrend: 8.2, // Ces valeurs pourraient venir d'une API de stats
          fraudTrend: fraudDetected > 0 ? 15.3 : 0,
        })
      } catch (err) {
        console.error("Erreur lors du chargement des donnees:", err)
        setError("Impossible de charger les donnees du dashboard")
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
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
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                      <Spinner className="size-8" />
                      <span className="ml-3 text-muted-foreground">Chargement des donnees...</span>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center py-20">
                      <p className="text-destructive">{error}</p>
                    </div>
                ) : (
                    <>
                      <SectionCards stats={stats} />
                      <div className="px-4 lg:px-6">
                        <ChartAreaInteractive claims={claims} />
                      </div>
                      <DataTable data={claims} />
                    </>
                )}
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
  )
}
