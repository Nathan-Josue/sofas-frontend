import { IconBell } from "@tabler/icons-react"

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

export function SiteHeader() {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <h1 className="text-base font-medium">Detection de Fraude</h1>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative">
            <IconBell className="size-5" />
            <Badge className="absolute -top-1 -right-1 size-5 rounded-full p-0 text-xs flex items-center justify-center">
              3
            </Badge>
            <span className="sr-only">Notifications</span>
          </Button>
          <Separator
            orientation="vertical"
            className="mx-2 hidden data-[orientation=vertical]:h-4 sm:block"
          />
          <span className="hidden text-sm text-muted-foreground sm:block">
            Derniere analyse : il y a 2 min
          </span>
        </div>
      </div>
    </header>
  )
}
