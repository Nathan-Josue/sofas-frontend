import { AppSidebar } from "@/components/app-sidebar"
import { ClaimForm } from "@/components/forms/claim-form"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export default function NewClaimPage() {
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
            <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Nouvelle Reclamation</h1>
                <p className="text-muted-foreground">
                  Soumettez une nouvelle reclamation pour analyse de fraude automatique
                </p>
              </div>
              <div className="max-w-4xl">
                <ClaimForm />
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
