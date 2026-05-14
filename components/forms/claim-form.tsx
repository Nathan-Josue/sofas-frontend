"use client"

import { useState } from "react"
import { IconLoader2, IconFileReport, IconUser, IconBuildingHospital, IconCurrencyDollar, IconCalendar, IconChevronLeft, IconChevronRight, IconCheck } from "@tabler/icons-react"

import { fraudApi, type ClaimIngestRequest, type ApiError } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

interface ClaimFormProps {
  onSuccess?: () => void
}

const STEPS = [
  { id: 1, title: "Informations generales", icon: IconUser },
  { id: 2, title: "Prestataire & Dates", icon: IconBuildingHospital },
  { id: 3, title: "Details financiers", icon: IconCurrencyDollar },
]

export function ClaimForm({ onSuccess }: ClaimFormProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    // Required fields
    claim_external_id: "",
    hospital_id: "",
    policy_number: "",
    patient_external_id: "",
    patient_age: "",
    patient_gender: "",
    claim_date: "",
    service_date: "",
    policy_expiration_date: "",
    claim_amount: "",
    // Optional fields
    patient_city: "",
    patient_state: "",
    provider_type: "",
    provider_specialty: "",
    provider_city: "",
    provider_state: "",
    deductible_amount: "",
    copay_amount: "",
    diagnosis_code: "",
    procedure_code: "",
    number_of_procedures: "",
    admission_type: "",
    discharge_type: "",
    length_of_stay_days: "",
    service_type: "",
    previous_claims_patient: "0",
    previous_claims_provider: "0",
    provider_patient_distance_miles: "",
    claim_submitted_late: false,
  })

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(
            formData.claim_external_id &&
            formData.policy_number &&
            formData.claim_amount &&
            formData.patient_external_id &&
            formData.patient_age &&
            formData.patient_gender
        )
      case 2:
        return !!(
            formData.hospital_id &&
            formData.claim_date &&
            formData.service_date &&
            formData.policy_expiration_date
        )
      case 3:
        return true // Optional fields
      default:
        return false
    }
  }

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (validateStep(currentStep) && currentStep < 3) {
      setCurrentStep(currentStep + 1)
      setError(null)
    } else if (!validateStep(currentStep)) {
      setError("Veuillez remplir tous les champs obligatoires")
    }
  }

  const handlePrevious = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      setError(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateStep(1) || !validateStep(2)) {
      setError("Veuillez remplir tous les champs obligatoires")
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const payload: ClaimIngestRequest = {
        claim_external_id: parseInt(formData.claim_external_id),
        hospital_id: parseInt(formData.hospital_id),
        policy_number: formData.policy_number,
        patient_external_id: parseInt(formData.patient_external_id),
        patient_age: parseInt(formData.patient_age),
        patient_gender: formData.patient_gender,
        claim_date: formData.claim_date,
        service_date: formData.service_date,
        policy_expiration_date: formData.policy_expiration_date,
        claim_amount: parseFloat(formData.claim_amount),
        patient_city: formData.patient_city || null,
        patient_state: formData.patient_state || null,
        provider_type: formData.provider_type || null,
        provider_specialty: formData.provider_specialty || null,
        provider_city: formData.provider_city || null,
        provider_state: formData.provider_state || null,
        deductible_amount: formData.deductible_amount ? parseFloat(formData.deductible_amount) : null,
        copay_amount: formData.copay_amount ? parseFloat(formData.copay_amount) : null,
        diagnosis_code: formData.diagnosis_code || null,
        procedure_code: formData.procedure_code || null,
        number_of_procedures: formData.number_of_procedures ? parseInt(formData.number_of_procedures) : null,
        admission_type: formData.admission_type || null,
        discharge_type: formData.discharge_type || null,
        length_of_stay_days: formData.length_of_stay_days ? parseInt(formData.length_of_stay_days) : null,
        service_type: formData.service_type || null,
        previous_claims_patient: parseInt(formData.previous_claims_patient) || 0,
        previous_claims_provider: parseInt(formData.previous_claims_provider) || 0,
        provider_patient_distance_miles: formData.provider_patient_distance_miles ? parseFloat(formData.provider_patient_distance_miles) : null,
        claim_submitted_late: formData.claim_submitted_late,
      }

      await fraudApi.ingestClaim(payload)

      setSuccess(true)
      setFormData({
        claim_external_id: "",
        hospital_id: "",
        policy_number: "",
        patient_external_id: "",
        patient_age: "",
        patient_gender: "",
        claim_date: "",
        service_date: "",
        policy_expiration_date: "",
        claim_amount: "",
        patient_city: "",
        patient_state: "",
        provider_type: "",
        provider_specialty: "",
        provider_city: "",
        provider_state: "",
        deductible_amount: "",
        copay_amount: "",
        diagnosis_code: "",
        procedure_code: "",
        number_of_procedures: "",
        admission_type: "",
        discharge_type: "",
        length_of_stay_days: "",
        service_type: "",
        previous_claims_patient: "0",
        previous_claims_provider: "0",
        provider_patient_distance_miles: "",
        claim_submitted_late: false,
      })
      setCurrentStep(1)
      onSuccess?.()
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || "Erreur lors de la creation de la reclamation")
    } finally {
      setIsLoading(false)
    }
  }

  return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
              <IconFileReport className="size-5 text-primary" />
            </div>
            <div>
              <CardTitle>Nouvelle Reclamation</CardTitle>
              <CardDescription>
                Soumettez une nouvelle reclamation pour analyse de fraude
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Stepper */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {STEPS.map((step, index) => (
                  <div key={step.id} className="flex flex-1 items-center">
                    <div className="flex flex-col items-center gap-2">
                      <div
                          className={cn(
                              "flex size-10 items-center justify-center rounded-full border-2 transition-colors",
                              currentStep === step.id
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : currentStep > step.id
                                      ? "border-primary bg-primary text-primary-foreground"
                                      : "border-muted-foreground/30 bg-background text-muted-foreground"
                          )}
                      >
                        {currentStep > step.id ? (
                            <IconCheck className="size-5" />
                        ) : (
                            <step.icon className="size-5" />
                        )}
                      </div>
                      <span
                          className={cn(
                              "text-xs font-medium text-center max-w-[100px]",
                              currentStep >= step.id ? "text-foreground" : "text-muted-foreground"
                          )}
                      >
                    {step.title}
                  </span>
                    </div>
                    {index < STEPS.length - 1 && (
                        <div
                            className={cn(
                                "mx-2 h-0.5 flex-1 transition-colors",
                                currentStep > step.id ? "bg-primary" : "bg-muted-foreground/30"
                            )}
                        />
                    )}
                  </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
            )}

            {success && (
                <div className="rounded-md bg-green-500/10 p-3 text-sm text-green-600">
                  Reclamation creee avec succes! Analyse de fraude en cours...
                </div>
            )}

            {/* Step 1: Informations generales */}
            {currentStep === 1 && (
                <div className="flex flex-col gap-6">
                  {/* Claim Information */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <IconFileReport className="size-4" />
                      Informations de la reclamation
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="claim_external_id">
                          ID Reclamation <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="claim_external_id"
                            type="number"
                            placeholder="12345"
                            value={formData.claim_external_id}
                            onChange={(e) => setFormData({ ...formData, claim_external_id: e.target.value })}
                            required
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="policy_number">
                          Numero de police <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="policy_number"
                            type="text"
                            placeholder="POL-2024-001"
                            value={formData.policy_number}
                            onChange={(e) => setFormData({ ...formData, policy_number: e.target.value })}
                            required
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="claim_amount">
                          Montant <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="claim_amount"
                            type="number"
                            step="0.01"
                            placeholder="1500.00"
                            value={formData.claim_amount}
                            onChange={(e) => setFormData({ ...formData, claim_amount: e.target.value })}
                            required
                            disabled={isLoading}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Patient Information */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <IconUser className="size-4" />
                      Informations du patient
                    </div>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="patient_external_id">
                          ID Patient <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="patient_external_id"
                            type="number"
                            placeholder="1001"
                            value={formData.patient_external_id}
                            onChange={(e) => setFormData({ ...formData, patient_external_id: e.target.value })}
                            required
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="patient_age">
                          Age <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="patient_age"
                            type="number"
                            placeholder="45"
                            value={formData.patient_age}
                            onChange={(e) => setFormData({ ...formData, patient_age: e.target.value })}
                            required
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="patient_gender">
                          Genre <span className="text-destructive">*</span>
                        </Label>
                        <Select
                            value={formData.patient_gender}
                            onValueChange={(value) => setFormData({ ...formData, patient_gender: value })}
                            disabled={isLoading}
                        >
                          <SelectTrigger id="patient_gender">
                            <SelectValue placeholder="Selectionnez" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Masculin</SelectItem>
                            <SelectItem value="Female">Feminin</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="patient_city">Ville</Label>
                        <Input
                            id="patient_city"
                            type="text"
                            placeholder="Seattle"
                            value={formData.patient_city}
                            onChange={(e) => setFormData({ ...formData, patient_city: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="patient_state">Etat/Region</Label>
                        <Input
                            id="patient_state"
                            type="text"
                            placeholder="MN"
                            value={formData.patient_state}
                            onChange={(e) => setFormData({ ...formData, patient_state: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                    </div>
                  </div>
                </div>
            )}

            {/* Step 2: Prestataire & Dates */}
            {currentStep === 2 && (
                <div className="flex flex-col gap-6">
                  {/* Provider Information */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <IconBuildingHospital className="size-4" />
                      Informations du prestataire
                    </div>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="hospital_id">
                          ID Hopital <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="hospital_id"
                            type="number"
                            placeholder="100"
                            value={formData.hospital_id}
                            onChange={(e) => setFormData({ ...formData, hospital_id: e.target.value })}
                            required
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="provider_type">Type</Label>
                        <Select
                            value={formData.provider_type}
                            onValueChange={(value) => setFormData({ ...formData, provider_type: value })}
                            disabled={isLoading}
                        >
                          <SelectTrigger id="provider_type">
                            <SelectValue placeholder="Selectionnez" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Hospital">Hopital</SelectItem>
                            <SelectItem value="Specialist Office">Cabinet specialiste</SelectItem>
                            <SelectItem value="Clinic">Clinique</SelectItem>
                            <SelectItem value="Urgent Care">Soins urgents</SelectItem>
                            <SelectItem value="Lab">Laboratoire</SelectItem>
                            <SelectItem value="Pharmacy">Pharmacie</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="provider_specialty">Specialite</Label>
                        <Input
                            id="provider_specialty"
                            type="text"
                            placeholder="Cardiologie"
                            value={formData.provider_specialty}
                            onChange={(e) => setFormData({ ...formData, provider_specialty: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="provider_city">Ville</Label>
                        <Input
                            id="provider_city"
                            type="text"
                            placeholder="Denver"
                            value={formData.provider_city}
                            onChange={(e) => setFormData({ ...formData, provider_city: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="provider_state">Etat/Region</Label>
                        <Input
                            id="provider_state"
                            type="text"
                            placeholder="MN"
                            value={formData.provider_state}
                            onChange={(e) => setFormData({ ...formData, provider_state: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <IconCalendar className="size-4" />
                      Dates
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="claim_date">
                          Date de reclamation <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="claim_date"
                            type="date"
                            value={formData.claim_date}
                            onChange={(e) => setFormData({ ...formData, claim_date: e.target.value })}
                            required
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="service_date">
                          Date de service <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="service_date"
                            type="date"
                            value={formData.service_date}
                            onChange={(e) => setFormData({ ...formData, service_date: e.target.value })}
                            required
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="policy_expiration_date">
                          Expiration police <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="policy_expiration_date"
                            type="date"
                            value={formData.policy_expiration_date}
                            onChange={(e) => setFormData({ ...formData, policy_expiration_date: e.target.value })}
                            required
                            disabled={isLoading}
                        />
                      </div>
                    </div>
                  </div>
                </div>
            )}

            {/* Step 3: Details financiers et medicaux */}
            {currentStep === 3 && (
                <div className="flex flex-col gap-6">
                  {/* Financial Details */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <IconCurrencyDollar className="size-4" />
                      Details financiers
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="deductible_amount">Franchise</Label>
                        <Input
                            id="deductible_amount"
                            type="number"
                            step="0.01"
                            placeholder="100.00"
                            value={formData.deductible_amount}
                            onChange={(e) => setFormData({ ...formData, deductible_amount: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="copay_amount">Copaiement</Label>
                        <Input
                            id="copay_amount"
                            type="number"
                            step="0.01"
                            placeholder="20.00"
                            value={formData.copay_amount}
                            onChange={(e) => setFormData({ ...formData, copay_amount: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="number_of_procedures">Nb de procedures</Label>
                        <Input
                            id="number_of_procedures"
                            type="number"
                            placeholder="3"
                            value={formData.number_of_procedures}
                            onChange={(e) => setFormData({ ...formData, number_of_procedures: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Medical Details */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      Details medicaux
                    </div>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="diagnosis_code">Code diagnostic</Label>
                        <Input
                            id="diagnosis_code"
                            type="text"
                            placeholder="ICD-10"
                            value={formData.diagnosis_code}
                            onChange={(e) => setFormData({ ...formData, diagnosis_code: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="procedure_code">Code procedure</Label>
                        <Input
                            id="procedure_code"
                            type="text"
                            placeholder="CPT"
                            value={formData.procedure_code}
                            onChange={(e) => setFormData({ ...formData, procedure_code: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="admission_type">Type d&apos;admission</Label>
                        <Select
                            value={formData.admission_type}
                            onValueChange={(value) => setFormData({ ...formData, admission_type: value })}
                            disabled={isLoading}
                        >
                          <SelectTrigger id="admission_type">
                            <SelectValue placeholder="Selectionnez" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Emergency">Urgence</SelectItem>
                            <SelectItem value="Elective">Electif</SelectItem>
                            <SelectItem value="Urgent">Urgent</SelectItem>
                            <SelectItem value="Newborn">Nouveau-ne</SelectItem>
                            <SelectItem value="Trauma">Traumatisme</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="length_of_stay_days">Duree de sejour (jours)</Label>
                        <Input
                            id="length_of_stay_days"
                            type="number"
                            placeholder="5"
                            value={formData.length_of_stay_days}
                            onChange={(e) => setFormData({ ...formData, length_of_stay_days: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="discharge_type">Type de sortie</Label>
                        <Select
                            value={formData.discharge_type}
                            onValueChange={(value) => setFormData({ ...formData, discharge_type: value })}
                            disabled={isLoading}
                        >
                          <SelectTrigger id="discharge_type">
                            <SelectValue placeholder="Selectionnez" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Home">Domicile</SelectItem>
                            <SelectItem value="Transfer">Transfert</SelectItem>
                            <SelectItem value="Skilled Nursing">Soins infirmiers</SelectItem>
                            <SelectItem value="Rehab">Readaptation</SelectItem>
                            <SelectItem value="Deceased">Deces</SelectItem>
                            <SelectItem value="Left AMA">Depart volontaire</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="service_type">Type de service</Label>
                        <Select
                            value={formData.service_type}
                            onValueChange={(value) => setFormData({ ...formData, service_type: value })}
                            disabled={isLoading}
                        >
                          <SelectTrigger id="service_type">
                            <SelectValue placeholder="Selectionnez" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Laboratory">Laboratoire</SelectItem>
                            <SelectItem value="Imaging">Imagerie</SelectItem>
                            <SelectItem value="Surgery">Chirurgie</SelectItem>
                            <SelectItem value="Consultation">Consultation</SelectItem>
                            <SelectItem value="Therapy">Therapie</SelectItem>
                            <SelectItem value="Emergency">Urgence</SelectItem>
                            <SelectItem value="Pharmacy">Pharmacie</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="previous_claims_patient">Reclamations anterieures (patient)</Label>
                        <Input
                            id="previous_claims_patient"
                            type="number"
                            placeholder="0"
                            value={formData.previous_claims_patient}
                            onChange={(e) => setFormData({ ...formData, previous_claims_patient: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="previous_claims_provider">Reclamations anterieures (prestataire)</Label>
                        <Input
                            id="previous_claims_provider"
                            type="number"
                            placeholder="19"
                            value={formData.previous_claims_provider}
                            onChange={(e) => setFormData({ ...formData, previous_claims_provider: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="provider_patient_distance_miles">Distance patient-prestataire (miles)</Label>
                        <Input
                            id="provider_patient_distance_miles"
                            type="number"
                            step="0.01"
                            placeholder="574.61"
                            value={formData.provider_patient_distance_miles}
                            onChange={(e) => setFormData({ ...formData, provider_patient_distance_miles: e.target.value })}
                            disabled={isLoading}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Additional Info */}
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex flex-col gap-1">
                      <Label htmlFor="claim_submitted_late">Reclamation soumise en retard</Label>
                      <span className="text-sm text-muted-foreground">
                    Cochez si la reclamation a ete soumise apres le delai normal
                  </span>
                    </div>
                    <Switch
                        id="claim_submitted_late"
                        checked={formData.claim_submitted_late}
                        onCheckedChange={(checked) => setFormData({ ...formData, claim_submitted_late: checked })}
                        disabled={isLoading}
                    />
                  </div>
                </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t">
              <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 1 || isLoading}
              >
                <IconChevronLeft className="mr-2 size-4" />
                Precedent
              </Button>

              {currentStep < 3 ? (
                  <Button type="button" onClick={handleNext} disabled={isLoading}>
                    Suivant
                    <IconChevronRight className="ml-2 size-4" />
                  </Button>
              ) : (
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                        <>
                          <IconLoader2 className="mr-2 size-4 animate-spin" />
                          Soumission en cours...
                        </>
                    ) : (
                        <>
                          <IconFileReport className="mr-2 size-4" />
                          Soumettre
                        </>
                    )}
                  </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
  )
}
