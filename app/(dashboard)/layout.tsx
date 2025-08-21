import type React from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { UserNav } from "@/components/layout/user-nav"
import { SidebarToggle } from "@/components/layout/sidebar-toggle"
import { LayoutContainer } from "@/components/layout/layout-container"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-3 md:px-6">
        <div className="flex flex-1 items-center gap-2 md:gap-4">
          <SidebarToggle />
          <h1 className="text-lg md:text-xl font-semibold truncate">Café Management</h1>
        </div>
        <div className="flex items-center gap-1 md:gap-2">
          <ThemeToggle />
          <UserNav />
        </div>
      </header>
      <div className="flex flex-1 relative">
        <Sidebar />
        <LayoutContainer>{children}</LayoutContainer>
      </div>
    </div>
  )
}
