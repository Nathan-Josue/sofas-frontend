import {
  IconAlertTriangle,
  IconArrowLeft,
  IconBrain,
  IconCalendar,
  IconClock,
  IconFileAnalytics,
  IconShieldCheck,
  IconStethoscope,
  IconUser,
} from "@tabler/icons-react"
import Link from "next/link"

import { AppSidebar } from '@/components/app-sidebar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar'

// Mock data for case details
const caseData = {
  claimId: "CLM-2024-001847",
  patient: {
    name: "John Martinez",
    age: 45,
    memberId: "MEM-892341",
    policyType: "Premium Health Plan",
  },
  provider: {
    name: "Metro Health Clinic",
    type: "Outpatient Clinic",
    npi: "1234567890",
    address: "123 Medical Center Dr, Los Angeles, CA 90001",
  },
  claim: {
    amount: 45250,
    submissionDate: "2024-06-28",
    serviceDate: "2024-06-25",
    diagnosisCode: "M54.5 - Low back pain",
    procedureCodes: ["99214", "97140", "97110", "20552"],
  },
  fraud: {
    score: 92,
    riskLevel: "Critical",
    status: "Under Investigation",
    flags: [
      "Unusually high billing frequency",
      "Multiple procedures on same day",
      "Provider has 3 prior fraud cases",
      "Amount exceeds typical range by 340%",
    ],
    aiExplanation:
      "The AI model detected several anomalies: (1) The provider has submitted 47 claims in the past month, which is 3.2x the average for similar providers. (2) The combination of procedures billed suggests potential unbundling. (3) The total amount is significantly higher than the 95th percentile for similar claims. (4) The provider has been flagged in 3 previous fraud investigations.",
  },
  timeline: [
    { date: "2024-06-28", event: "Claim submitted", type: "info" },
    { date: "2024-06-28", event: "AI flagged as high risk (Score: 92)", type: "alert" },
    { date: "2024-06-29", event: "Assigned to investigator Sarah Chen", type: "info" },
    { date: "2024-06-30", event: "Initial review completed", type: "info" },
    { date: "2024-07-01", event: "Additional documentation requested", type: "action" },
  ],
}

export default async function CaseDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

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
        <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b px-4 lg:px-6">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">
              <IconArrowLeft className="mr-2 size-4" />
              Back to Dashboard
            </Link>
          </Button>
          <Separator orientation="vertical" className="mx-2 h-4" />
          <h1 className="text-base font-medium">Case Details: {caseData.claimId}</h1>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="destructive">
              <IconAlertTriangle className="mr-1 size-3" />
              {caseData.fraud.riskLevel}
            </Badge>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
          {/* Fraud Score and Status */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>AI Fraud Score</CardDescription>
                <CardTitle className="text-4xl font-bold tabular-nums text-destructive">
                  {caseData.fraud.score}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-destructive"
                    style={{ width: `${caseData.fraud.score}%` }}
                  />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  High confidence fraud indicator
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Claim Amount</CardDescription>
                <CardTitle className="text-4xl font-bold tabular-nums">
                  ${caseData.claim.amount.toLocaleString()}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-destructive font-medium">
                  340% above typical range
                </p>
                <p className="text-sm text-muted-foreground">
                  Expected: $8,000 - $13,000
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Investigation Status</CardDescription>
                <CardTitle className="text-2xl font-bold">
                  {caseData.fraud.status}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Assigned to: Sarah Chen
                </p>
                <p className="text-sm text-muted-foreground">
                  Started: Jul 1, 2024
                </p>
              </CardContent>
            </Card>
          </div>

          {/* AI Explanation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IconBrain className="size-5 text-primary" />
                AI Model Explanation
              </CardTitle>
              <CardDescription>
                Why this claim was flagged by our fraud detection model
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed">{caseData.fraud.aiExplanation}</p>
              <Separator className="my-4" />
              <div className="grid gap-2">
                <p className="text-sm font-medium">Detected Anomalies:</p>
                <ul className="grid gap-2">
                  {caseData.fraud.flags.map((flag, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <IconAlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Patient and Provider Info */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconUser className="size-5" />
                  Patient Information
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium">{caseData.patient.name}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Age</span>
                  <span className="font-medium">{caseData.patient.age} years</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Member ID</span>
                  <span className="font-mono font-medium">{caseData.patient.memberId}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Policy Type</span>
                  <span className="font-medium">{caseData.patient.policyType}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconStethoscope className="size-5" />
                  Provider Information
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium">{caseData.provider.name}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <span className="font-medium">{caseData.provider.type}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">NPI</span>
                  <span className="font-mono font-medium">{caseData.provider.npi}</span>
                </div>
                <Separator />
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground">Address</span>
                  <span className="text-sm">{caseData.provider.address}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Claim Details and Timeline */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconFileAnalytics className="size-5" />
                  Claim Details
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Claim ID</span>
                  <span className="font-mono font-medium text-primary">{caseData.claimId}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service Date</span>
                  <span className="font-medium">{caseData.claim.serviceDate}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Submission Date</span>
                  <span className="font-medium">{caseData.claim.submissionDate}</span>
                </div>
                <Separator />
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground">Diagnosis</span>
                  <span className="text-sm font-medium">{caseData.claim.diagnosisCode}</span>
                </div>
                <Separator />
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground">Procedure Codes</span>
                  <div className="flex flex-wrap gap-1">
                    {caseData.claim.procedureCodes.map((code) => (
                      <Badge key={code} variant="secondary" className="font-mono">
                        {code}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconClock className="size-5" />
                  Investigation Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative space-y-4">
                  {caseData.timeline.map((item, index) => (
                    <div key={index} className="flex gap-3">
                      <div className="relative flex flex-col items-center">
                        <div
                          className={`size-3 rounded-full ${
                            item.type === "alert"
                              ? "bg-destructive"
                              : item.type === "action"
                              ? "bg-primary"
                              : "bg-muted-foreground"
                          }`}
                        />
                        {index < caseData.timeline.length - 1 && (
                          <div className="absolute top-3 h-full w-px bg-border" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="text-sm font-medium">{item.event}</p>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <IconCalendar className="size-3" />
                          {item.date}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <Button>
              <IconShieldCheck className="mr-2 size-4" />
              Mark as Cleared
            </Button>
            <Button variant="destructive">
              <IconAlertTriangle className="mr-2 size-4" />
              Confirm Fraud
            </Button>
            <Button variant="outline">Request Additional Info</Button>
            <Button variant="outline">Export Report</Button>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
