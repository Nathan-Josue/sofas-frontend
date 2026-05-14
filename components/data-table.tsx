"use client"

import * as React from "react"
import Link from "next/link"
import {
  IconAlertTriangle,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconCircleCheckFilled,
  IconDotsVertical,
  IconExternalLink,
  IconEye,
  IconFilter,
  IconLayoutColumns,
  IconLoader,
  IconSearch,
  IconShieldCheck,
} from "@tabler/icons-react"
import {
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table"
import { z } from "zod"

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

// Fonction pour normaliser les donnees de l'API (PascalCase -> snake_case)
function normalizeClaimData(data: Record<string, unknown>): Record<string, unknown> {
  const keyMap: Record<string, string> = {
    // Identifiants
    'Claim_Date': 'claim_date',
    'Service_Date': 'service_date',
    'Policy_Expiration_Date': 'policy_expiration_date',
    'Claim_Amount': 'claim_amount',
    'Patient_Age': 'patient_age',
    'Patient_Gender': 'patient_gender',
    'Patient_City': 'patient_city',
    'Patient_State': 'patient_state',
    'Provider_Type': 'provider_type',
    'Provider_Specialty': 'provider_specialty',
    'Provider_City': 'provider_city',
    'Provider_State': 'provider_state',
    'Diagnosis_Code': 'diagnosis_code',
    'Procedure_Code': 'procedure_code',
    'Number_of_Procedures': 'number_of_procedures',
    'Admission_Type': 'admission_type',
    'Discharge_Type': 'discharge_type',
    'Length_of_Stay_Days': 'length_of_stay_days',
    'Service_Type': 'service_type',
    'Deductible_Amount': 'deductible_amount',
    'CoPay_Amount': 'copay_amount',
    'Number_of_Previous_Claims_Patient': 'previous_claims_patient',
    'Number_of_Previous_Claims_Provider': 'previous_claims_provider',
    'Provider_Patient_Distance_Miles': 'provider_patient_distance_miles',
    'Claim_Submitted_Late': 'claim_submitted_late',
    'Hospital_ID': 'hospital_id',
    'Policy_Number': 'policy_number',
    'Patient_External_ID': 'patient_external_id',
    'Claim_External_ID': 'claim_external_id',
  }
  
  const normalized: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(data)) {
    const normalizedKey = keyMap[key] || key.toLowerCase()
    normalized[normalizedKey] = value
  }
  return normalized
}

// Fonction utilitaire pour normaliser un tableau de donnees
export function normalizeClaimsData(data: Record<string, unknown>[]): Record<string, unknown>[] {
  return data.map(normalizeClaimData)
}

// Schema correspondant aux donnees API (IngestResponse + ClaimIngestRequest)
export const schema = z.object({
  // Identifiants
  id: z.number().optional(), // claim_id interne
  claim_id: z.number().optional(),
  claim_external_id: z.number(),
  
  // Patient
  patient_external_id: z.number(),
  patient_age: z.number().optional(),
  patient_gender: z.string().optional(),
  patient_city: z.string().nullable().optional(),
  patient_state: z.string().nullable().optional(),
  
  // Provider/Hospital
  hospital_id: z.number(),
  provider_type: z.string().nullable().optional(),
  provider_specialty: z.string().nullable().optional(),
  provider_city: z.string().nullable().optional(),
  provider_state: z.string().nullable().optional(),
  
  // Policy
  policy_number: z.string(),
  policy_expiration_date: z.string().optional(),
  
  // Dates
  claim_date: z.string(),
  service_date: z.string().optional(),
  
  // Montants
  claim_amount: z.union([z.number(), z.string()]),
  deductible_amount: z.union([z.number(), z.string()]).nullable().optional(),
  copay_amount: z.union([z.number(), z.string()]).nullable().optional(),
  
  // Medical
  diagnosis_code: z.string().nullable().optional(),
  procedure_code: z.string().nullable().optional(),
  number_of_procedures: z.number().nullable().optional(),
  admission_type: z.string().nullable().optional(),
  discharge_type: z.string().nullable().optional(),
  length_of_stay_days: z.number().nullable().optional(),
  service_type: z.string().nullable().optional(),
  
  // Historique
  previous_claims_patient: z.number().nullable().optional(),
  previous_claims_provider: z.number().nullable().optional(),
  provider_patient_distance_miles: z.union([z.number(), z.string()]).nullable().optional(),
  claim_submitted_late: z.boolean().nullable().optional(),
  
  // Prediction (PredictResponse)
  fraud_score: z.number().optional(),
  prediction: z.boolean().optional(),
  risk_level: z.string().optional(),
  confidence_score: z.number().optional(),
  model_version: z.string().optional(),
  
  // Statut interne (pour l'UI)
  status: z.string().optional(),
})

function getRiskLevelBadge(riskLevel: string) {
  switch (riskLevel) {
    case "Critique":
      return (
        <Badge variant="destructive" className="font-medium">
          <IconAlertTriangle className="mr-1 size-3" />
          Critique
        </Badge>
      )
    case "Eleve":
      return (
        <Badge variant="outline" className="border-orange-500/50 text-orange-600 dark:text-orange-400 font-medium">
          Eleve
        </Badge>
      )
    case "Moyen":
      return (
        <Badge variant="outline" className="border-yellow-500/50 text-yellow-600 dark:text-yellow-400 font-medium">
          Moyen
        </Badge>
      )
    case "Faible":
      return (
        <Badge variant="outline" className="border-green-500/50 text-green-600 dark:text-green-400 font-medium">
          Faible
        </Badge>
      )
    default:
      return <Badge variant="outline">{riskLevel}</Badge>
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "Fraude Confirmee":
      return (
        <Badge variant="destructive" className="font-medium">
          <IconAlertTriangle className="mr-1 size-3" />
          Fraude Confirmee
        </Badge>
      )
    case "En Investigation":
      return (
        <Badge variant="outline" className="border-primary/50 text-primary font-medium">
          <IconLoader className="mr-1 size-3 animate-spin" />
          En Investigation
        </Badge>
      )
    case "Signale":
      return (
        <Badge variant="outline" className="border-orange-500/50 text-orange-600 dark:text-orange-400 font-medium">
          Signale
        </Badge>
      )
    case "En Attente":
      return (
        <Badge variant="outline" className="text-muted-foreground font-medium">
          En Attente
        </Badge>
      )
    case "Valide":
      return (
        <Badge variant="outline" className="border-green-500/50 text-green-600 dark:text-green-400 font-medium">
          <IconCircleCheckFilled className="mr-1 size-3 fill-green-500" />
          Valide
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

function FraudScoreCell({ score }: { score: number }) {
  let colorClass = "text-green-600 dark:text-green-400"
  if (score >= 90) {
    colorClass = "text-red-600 dark:text-red-400"
  } else if (score >= 70) {
    colorClass = "text-orange-600 dark:text-orange-400"
  } else if (score >= 50) {
    colorClass = "text-yellow-600 dark:text-yellow-400"
  }

  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full ${
            score >= 90
              ? "bg-red-500"
              : score >= 70
              ? "bg-orange-500"
              : score >= 50
              ? "bg-yellow-500"
              : "bg-green-500"
          }`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={`font-mono font-semibold ${colorClass}`}>{score}</span>
    </div>
  )
}

const columns: ColumnDef<z.infer<typeof schema>>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Tout selectionner"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Selectionner la ligne"
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "claim_external_id",
    header: "N° Reclamation",
    cell: ({ row }) => (
      <div className="font-mono text-sm font-medium text-primary">
        CLM-{row.original.claim_external_id}
      </div>
    ),
    enableHiding: false,
  },
  {
    accessorKey: "patient_external_id",
    header: "Patient ID",
    cell: ({ row }) => (
      <div className="font-medium">
        <span className="text-muted-foreground">PAT-</span>
        {row.original.patient_external_id}
        {row.original.patient_gender && (
          <span className="ml-2 text-xs text-muted-foreground">
            ({row.original.patient_gender}, {row.original.patient_age} ans)
          </span>
        )}
      </div>
    ),
  },
  {
    accessorKey: "hospital_id",
    header: "Prestataire",
    cell: ({ row }) => (
      <div className="text-muted-foreground">
        <span className="font-medium text-foreground">HOP-{row.original.hospital_id}</span>
        {row.original.provider_specialty && (
          <div className="text-xs">{row.original.provider_specialty}</div>
        )}
      </div>
    ),
  },
  {
    accessorKey: "fraud_score",
    header: () => <div>Score Fraude</div>,
    cell: ({ row }) => {
      const score = row.original.fraud_score
      if (score === undefined || score === null) {
        return <span className="text-muted-foreground">-</span>
      }
      // Convertir le score (0-1) en pourcentage (0-100)
      const scorePercent = Math.round(score * 100)
      return <FraudScoreCell score={scorePercent} />
    },
  },
  {
    accessorKey: "risk_level",
    header: "Niveau Risque",
    cell: ({ row }) => {
      const riskLevel = row.original.risk_level
      if (!riskLevel) return <span className="text-muted-foreground">-</span>
      // Mapper les niveaux de risque de l'API vers les labels francais
      const riskMap: Record<string, string> = {
        "critical": "Critique",
        "high": "Eleve",
        "medium": "Moyen",
        "low": "Faible",
        "Critique": "Critique",
        "Eleve": "Eleve",
        "Moyen": "Moyen",
        "Faible": "Faible",
      }
      return getRiskLevelBadge(riskMap[riskLevel] || riskLevel)
    },
  },
  {
    accessorKey: "claim_amount",
    header: () => <div className="text-right">Montant</div>,
    cell: ({ row }) => {
      const rawAmount = row.original?.claim_amount
      if (rawAmount == null) {
        return <div className="text-right font-mono font-medium">- €</div>
      }
      const amount = typeof rawAmount === 'string' 
        ? parseFloat(rawAmount) 
        : rawAmount
      return (
        <div className="text-right font-mono font-medium">
          {amount.toLocaleString("fr-FR")} €
        </div>
      )
    },
  },
  {
    accessorKey: "claim_date",
    header: "Date",
    cell: ({ row }) => (
      <div className="text-muted-foreground">
        {new Date(row.original.claim_date).toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </div>
    ),
  },
  {
    accessorKey: "policy_number",
    header: "N° Police",
    cell: ({ row }) => (
      <div className="font-mono text-sm text-muted-foreground">
        {row.original.policy_number}
      </div>
    ),
  },
  {
    accessorKey: "prediction",
    header: "Prediction",
    cell: ({ row }) => {
      const prediction = row.original.prediction
      if (prediction === undefined || prediction === null) {
        return <span className="text-muted-foreground">-</span>
      }
      return prediction ? (
        <Badge variant="destructive" className="font-medium">
          <IconAlertTriangle className="mr-1 size-3" />
          Fraude
        </Badge>
      ) : (
        <Badge variant="outline" className="border-green-500/50 text-green-600 dark:text-green-400 font-medium">
          <IconCircleCheckFilled className="mr-1 size-3 fill-green-500" />
          Legitime
        </Badge>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Statut",
    cell: ({ row }) => {
      const status = row.original.status
      if (!status) return <span className="text-muted-foreground">-</span>
      return getStatusBadge(status)
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const claimId = row.original.claim_id || row.original.claim_external_id
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex size-8 text-muted-foreground data-[state=open]:bg-muted"
              size="icon"
            >
              <IconDotsVertical />
              <span className="sr-only">Ouvrir menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/claims/${claimId}`}>
                <IconEye className="mr-2 size-4" />
                Voir Details
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <IconExternalLink className="mr-2 size-4" />
              Ouvrir Dossier
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <IconShieldCheck className="mr-2 size-4" />
              Marquer Valide
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]

export function DataTable({
  data: initialData,
}: {
  data: z.infer<typeof schema>[]
}) {
  // Normaliser les donnees pour gerer les deux formats (PascalCase et snake_case)
  const [data] = React.useState(() => 
    normalizeClaimsData(initialData as Record<string, unknown>[]) as z.infer<typeof schema>[]
  )
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  )
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })
  const [globalFilter, setGlobalFilter] = React.useState("")

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
      globalFilter,
    },
    getRowId: (row, index) => {
      if (!row) return `row-${index}`
      return (row.claim_id ?? row.claim_external_id ?? index).toString()
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  return (
    <div className="flex w-full flex-col gap-4 px-4 lg:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher reclamations..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="w-64 pl-9"
            />
          </div>
          <Select
            value={(table.getColumn("risk_level")?.getFilterValue() as string) ?? "all"}
            onValueChange={(value) =>
              table.getColumn("risk_level")?.setFilterValue(value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="w-36">
              <IconFilter className="mr-2 size-4" />
              <SelectValue placeholder="Niveau Risque" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous niveaux</SelectItem>
              <SelectItem value="critical">Critique</SelectItem>
              <SelectItem value="high">Eleve</SelectItem>
              <SelectItem value="medium">Moyen</SelectItem>
              <SelectItem value="low">Faible</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={(table.getColumn("status")?.getFilterValue() as string) ?? "all"}
            onValueChange={(value) =>
              table.getColumn("status")?.setFilterValue(value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous statuts</SelectItem>
              <SelectItem value="Fraude Confirmee">Fraude Confirmee</SelectItem>
              <SelectItem value="En Investigation">En Investigation</SelectItem>
              <SelectItem value="Signale">Signale</SelectItem>
              <SelectItem value="En Attente">En Attente</SelectItem>
              <SelectItem value="Valide">Valide</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <IconLayoutColumns />
                <span className="hidden lg:inline">Colonnes</span>
                <IconChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {table
                .getAllColumns()
                .filter(
                  (column) =>
                    typeof column.accessorFn !== "undefined" &&
                    column.getCanHide()
                )
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  )
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader className="bg-muted/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id} colSpan={header.colSpan}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="hover:bg-muted/50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  Aucun resultat.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="hidden flex-1 text-sm text-muted-foreground lg:flex">
          {table.getFilteredSelectedRowModel().rows.length} sur{" "}
          {table.getFilteredRowModel().rows.length} reclamation(s) selectionnee(s).
        </div>
        <div className="flex w-full items-center gap-8 lg:w-fit">
          <div className="hidden items-center gap-2 lg:flex">
            <Label htmlFor="rows-per-page" className="text-sm font-medium">
              Lignes par page
            </Label>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value))
              }}
            >
              <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                <SelectValue
                  placeholder={table.getState().pagination.pageSize}
                />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-fit items-center justify-center text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} sur{" "}
            {table.getPageCount()}
          </div>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Premiere page</span>
              <IconChevronsLeft />
            </Button>
            <Button
              variant="outline"
              className="size-8"
              size="icon"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Page precedente</span>
              <IconChevronLeft />
            </Button>
            <Button
              variant="outline"
              className="size-8"
              size="icon"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Page suivante</span>
              <IconChevronRight />
            </Button>
            <Button
              variant="outline"
              className="hidden size-8 lg:flex"
              size="icon"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Derniere page</span>
              <IconChevronsRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
