"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { 
  IconArrowLeft, 
  IconLoader2, 
  IconUser, 
  IconBuilding, 
  IconCalendar,
  IconCurrencyEuro,
  IconStethoscope,
  IconAlertTriangle,
  IconShieldCheck,
  IconFileText
} from "@tabler/icons-react"

import { AppSidebar } from '@/components/app-sidebar'
import { SiteHeader } from '@/components/site-header'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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

function getRiskBadgeVariant(riskLevel: string | null | undefined) {
  switch (riskLevel?.toLowerCase()) {
    case "critical":
      return "destructive"
    case "high":
      return "destructive"
    case "medium":
      return "secondary"
    case "low":
      return "outline"
    default:
      return "secondary"
  }
}

function formatDate(dateString: string | null | undefined) {
  if (!dateString) return "-"
  return new Date(dateString).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
}

function formatAmount(amount: number | string | null | undefined) {
  if (amount == null) return "-"
  const num = typeof amount === "string" ? parseFloat(amount) : amount
  return `${num.toLocaleString("fr-FR")} €`
}

export default function ClaimDetailPage() {
  const params = useParams()
  const router = useRouter()
  const claimId = params.id as string

  const [claim, setClaim] = useState<ClaimResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchClaim() {
      try {
        setLoading(true)
        const data = await fraudApi.getClaim(parseInt(claimId))
        setClaim(data)
      } catch (err) {
        console.error("Erreur lors du chargement de la reclamation:", err)
        setError("Impossible de charger les details de la reclamation")
      } finally {
        setLoading(false)
      }
    }

    if (claimId) {
      fetchClaim()
    }
  }, [claimId])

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
              {/* Navigation */}
              <div className="flex items-center gap-4 px-4 lg:px-6">
                <Button variant="ghost" size="sm" onClick={() => router.back()}>
                  <IconArrowLeft className="mr-2 size-4" />
                  Retour
                </Button>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <IconLoader2 className="size-8 animate-spin text-muted-foreground" />
                  <span className="ml-2 text-muted-foreground">Chargement...</span>
                </div>
              ) : error ? (
                <div className="flex items-center justify-center py-12">
                  <p className="text-destructive">{error}</p>
                </div>
              ) : claim ? (
                <>
                  {/* En-tete de page */}
                  <div className="flex flex-col gap-4 px-4 lg:px-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <h1 className="text-2xl font-bold tracking-tight">
                            Reclamation #{claim.claim_external_id || claim.claim_id}
                          </h1>
                          {claim.risk_level && (
                            <Badge variant={getRiskBadgeVariant(claim.risk_level)}>
                              Risque {claim.risk_level}
                            </Badge>
                          )}
                          {claim.is_fraudulent && (
                            <Badge variant="destructive">
                              <IconAlertTriangle className="mr-1 size-3" />
                              Fraude detectee
                            </Badge>
                          )}
                        </div>
                        <p className="text-muted-foreground">
                          Creee le {formatDate(claim.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Score de fraude */}
                  {claim.fraud_score != null && (
                    <div className="px-4 lg:px-6">
                      <Card className={claim.fraud_score > 0.7 ? "border-destructive" : ""}>
                        <CardHeader className="pb-2">
                          <CardTitle className="flex items-center gap-2">
                            {claim.fraud_score > 0.7 ? (
                              <IconAlertTriangle className="size-5 text-destructive" />
                            ) : (
                              <IconShieldCheck className="size-5 text-green-500" />
                            )}
                            Analyse de fraude
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-8">
                            <div>
                              <p className="text-sm text-muted-foreground">Score de fraude</p>
                              <p className={`text-3xl font-bold ${claim.fraud_score > 0.7 ? "text-destructive" : claim.fraud_score > 0.4 ? "text-yellow-500" : "text-green-500"}`}>
                                {(claim.fraud_score * 100).toFixed(1)}%
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Niveau de risque</p>
                              <p className="text-xl font-semibold capitalize">{claim.risk_level || "-"}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Prediction</p>
                              <p className="text-xl font-semibold">
                                {claim.prediction === true ? "Frauduleuse" : claim.prediction === false ? "Legitime" : "-"}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {/* Grille d'informations */}
                  <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 lg:grid-cols-2">
                    {/* Informations generales */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <IconFileText className="size-5" />
                          Informations generales
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">ID Externe</p>
                            <p className="font-medium">{claim.claim_external_id || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">ID Interne</p>
                            <p className="font-medium">{claim.claim_id}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Numero de police</p>
                            <p className="font-medium">{claim.policy_number || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">ID Hopital</p>
                            <p className="font-medium">{claim.hospital_id || "-"}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Informations patient */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <IconUser className="size-5" />
                          Patient
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">ID Patient</p>
                            <p className="font-medium">{claim.patient_external_id || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Age</p>
                            <p className="font-medium">{claim.patient_age ? `${claim.patient_age} ans` : "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Genre</p>
                            <p className="font-medium capitalize">{claim.patient_gender || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Ville</p>
                            <p className="font-medium">{claim.patient_city || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Etat/Region</p>
                            <p className="font-medium">{claim.patient_state || "-"}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Informations prestataire */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <IconBuilding className="size-5" />
                          Prestataire
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Type</p>
                            <p className="font-medium capitalize">{claim.provider_type || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Specialite</p>
                            <p className="font-medium capitalize">{claim.provider_specialty || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Ville</p>
                            <p className="font-medium">{claim.provider_city || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Etat/Region</p>
                            <p className="font-medium">{claim.provider_state || "-"}</p>
                          </div>
                          <div className="col-span-2">
                            <p className="text-sm text-muted-foreground">Distance patient-prestataire</p>
                            <p className="font-medium">
                              {claim.provider_patient_distance_miles 
                                ? `${claim.provider_patient_distance_miles} miles`
                                : "-"}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Dates */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <IconCalendar className="size-5" />
                          Dates
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Date de reclamation</p>
                            <p className="font-medium">{formatDate(claim.claim_date)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Date de service</p>
                            <p className="font-medium">{formatDate(claim.service_date)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Expiration police</p>
                            <p className="font-medium">{formatDate(claim.policy_expiration_date)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Soumise en retard</p>
                            <p className="font-medium">
                              {claim.claim_submitted_late === true ? "Oui" : claim.claim_submitted_late === false ? "Non" : "-"}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Montants */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <IconCurrencyEuro className="size-5" />
                          Montants
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Montant de la reclamation</p>
                            <p className="text-xl font-bold">{formatAmount(claim.claim_amount)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Franchise</p>
                            <p className="font-medium">{formatAmount(claim.deductible_amount)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Co-paiement</p>
                            <p className="font-medium">{formatAmount(claim.copay_amount)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Details medicaux */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <IconStethoscope className="size-5" />
                          Details medicaux
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Code diagnostic</p>
                            <p className="font-medium font-mono">{claim.diagnosis_code || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Code procedure</p>
                            <p className="font-medium font-mono">{claim.procedure_code || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Nombre de procedures</p>
                            <p className="font-medium">{claim.number_of_procedures ?? "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Type de service</p>
                            <p className="font-medium capitalize">{claim.service_type || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Type d&apos;admission</p>
                            <p className="font-medium capitalize">{claim.admission_type || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Type de sortie</p>
                            <p className="font-medium capitalize">{claim.discharge_type || "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Duree de sejour</p>
                            <p className="font-medium">
                              {claim.length_of_stay_days != null ? `${claim.length_of_stay_days} jours` : "-"}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Historique */}
                    <Card className="lg:col-span-2">
                      <CardHeader>
                        <CardTitle>Historique</CardTitle>
                        <CardDescription>Reclamations precedentes</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Reclamations precedentes du patient</p>
                            <p className="text-xl font-bold">{claim.previous_claims_patient ?? "-"}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Reclamations precedentes du prestataire</p>
                            <p className="text-xl font-bold">{claim.previous_claims_provider ?? "-"}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
