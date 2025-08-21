import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Sidebar } from "@/components/layout/sidebar" // Atualizado
import { ThemeToggle } from "@/components/layout/theme-toggle" // Atualizado
import { UserNav } from "@/components/layout/user-nav" // Atualizado
import { SidebarToggle } from "@/components/layout/sidebar-toggle" // Atualizado
import { LayoutContainer } from "@/components/layout/layout-container" // Atualizado

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Coffee Shop Management",
  description: "Sistema de Gestão de Produtos e Insumos para Cafeteria",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 md:px-6">
              <div className="flex flex-1 items-center gap-2 md:gap-4">
                <SidebarToggle />
                <h1 className="text-xl font-semibold">Café Management</h1>
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <UserNav />
              </div>
            </header>
            <div className="flex flex-1">
              <Sidebar />
              <LayoutContainer>{children}</LayoutContainer>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
