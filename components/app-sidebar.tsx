"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  IconAlertTriangle,
  IconBrain,
  IconChartBar,
  IconChartDots,
  IconDashboard,
  IconFileAnalytics,
  IconHelp,
  IconLogout,
  IconReport,
  IconScale,
  IconSearch,
  IconSettings,
  IconShieldCheck,
  IconStethoscope,
  IconUsers,
  IconBell,
  IconChevronRight,
} from "@tabler/icons-react"

import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/use-auth"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar"

const navigation = {
  main: [
    {
      title: "Tableau de bord",
      url: "/dashboard",
      icon: IconDashboard,
      exact: true,
    },
    {
      title: "Reclamations",
      url: "/dashboard/claims",
      icon: IconStethoscope,
    },
    {
      title: "Alertes Fraude",
      url: "/dashboard/alerts",
      icon: IconAlertTriangle,
      badge: "3",
      badgeVariant: "destructive" as const,
    },
    {
      title: "Scoring Risque",
      url: "/dashboard/risk",
      icon: IconScale,
    },
  ],
  analytics: [
    {
      title: "Analytiques",
      url: "/dashboard/analytics",
      icon: IconChartBar,
    },
    {
      title: "Insights IA",
      url: "/dashboard/insights",
      icon: IconBrain,
    },
    {
      title: "Monitoring Modele",
      url: "/dashboard/model",
      icon: IconChartDots,
    },
    {
      title: "Rapports",
      url: "/dashboard/reports",
      icon: IconReport,
    },
  ],
  admin: [
    {
      title: "Utilisateurs",
      url: "/dashboard/agents",
      icon: IconUsers,
    },
    {
      title: "Parametres",
      url: "/dashboard/settings",
      icon: IconSettings,
    },
  ],
  help: [
    {
      title: "Aide & Support",
      url: "/dashboard/help",
      icon: IconHelp,
    },
  ],
}

function NavItem({
                   item,
                   isActive,
                 }: {
  item: {
    title: string
    url: string
    icon: React.ComponentType<{ className?: string }>
    badge?: string
    badgeVariant?: "default" | "secondary" | "destructive" | "outline"
    exact?: boolean
  }
  isActive: boolean
}) {
  return (
      <SidebarMenuItem>
        <SidebarMenuButton
            asChild
            tooltip={item.title}
            className={cn(
                "group relative transition-all duration-200",
                isActive && "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
            )}
        >
          <Link href={item.url}>
            <item.icon className={cn(
                "size-4 shrink-0 transition-colors",
                isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
            )} />
            <span className="flex-1 truncate">{item.title}</span>
            {item.badge && (
                <Badge
                    variant={item.badgeVariant || "secondary"}
                    className={cn(
                        "ml-auto h-5 min-w-5 px-1.5 text-xs font-medium",
                        isActive && item.badgeVariant === "destructive" && "bg-white text-destructive"
                    )}
                >
                  {item.badge}
                </Badge>
            )}
            {isActive && (
                <div className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary-foreground" />
            )}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
  )
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const isActiveLink = (url: string, exact?: boolean) => {
    if (exact) return pathname === url
    return pathname === url || pathname.startsWith(url + "/")
  }

  const handleLogout = async () => {
    await logout()
  }

  const userInitials = user?.full_name
      ? user.full_name.split(" ").map(n => n[0]).join("").toUpperCase()
      : user?.email?.[0]?.toUpperCase() || "U"

  return (
      <Sidebar collapsible="offcanvas" className="border-r border-border/50" {...props}>
        {/* Header avec logo */}
        <SidebarHeader className="border-b border-border/50 px-4 py-4">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
              <IconShieldCheck className="size-5 text-primary-foreground" />
            </div>
            <div className="flex flex-col group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-semibold tracking-tight">HealthGuard</span>
              <span className="text-xs text-muted-foreground">Detection Fraude IA</span>
            </div>
          </Link>
        </SidebarHeader>

        <SidebarContent className="px-2 py-4">
          {/* Section Principale */}
          <SidebarGroup>
            <SidebarGroupLabel className="px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
              Principal
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {navigation.main.map((item) => (
                    <NavItem
                        key={item.url}
                        item={item}
                        isActive={isActiveLink(item.url, item.exact)}
                    />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <Separator className="my-4 opacity-50" />

          {/* Section Analytiques */}
          <SidebarGroup>
            <SidebarGroupLabel className="px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
              Analytiques & IA
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {navigation.analytics.map((item) => (
                    <NavItem
                        key={item.url}
                        item={item}
                        isActive={isActiveLink(item.url)}
                    />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <Separator className="my-4 opacity-50" />

          {/* Section Administration */}
          <SidebarGroup>
            <SidebarGroupLabel className="px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
              Administration
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {navigation.admin.map((item) => (
                    <NavItem
                        key={item.url}
                        item={item}
                        isActive={isActiveLink(item.url)}
                    />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Section Aide (en bas) */}
          <SidebarGroup className="mt-auto">
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {navigation.help.map((item) => (
                    <NavItem
                        key={item.url}
                        item={item}
                        isActive={isActiveLink(item.url)}
                    />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* Footer avec profil utilisateur */}
        <SidebarFooter className="border-t border-border/50 p-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                  variant="ghost"
                  className="h-auto w-full justify-start gap-3 px-2 py-2 hover:bg-accent"
              >
                <Avatar className="size-9 shrink-0">
                  <AvatarImage src="" alt={user?.full_name || "User"} />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-1 flex-col items-start text-left group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-medium">
                  {user?.full_name || user?.email || "Utilisateur"}
                </span>
                  <span className="truncate text-xs text-muted-foreground">
                  {user?.role === "admin" ? "Administrateur" : "Agent"}
                </span>
                </div>
                <IconChevronRight className="size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="w-56"
                side="right"
                align="end"
                sideOffset={8}
            >
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{user?.full_name || "Utilisateur"}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings">
                  <IconSettings className="mr-2 size-4" />
                  Parametres
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/notifications">
                  <IconBell className="mr-2 size-4" />
                  Notifications
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-destructive focus:text-destructive"
              >
                <IconLogout className="mr-2 size-4" />
                Deconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>
  )
}
