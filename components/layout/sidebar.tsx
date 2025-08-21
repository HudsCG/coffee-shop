"use client"

import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Coffee, Home, Package, FileText, DollarSign, BarChart, Menu, X } from "lucide-react"
import { useSidebarStore } from "@/lib/store"
import { useEffect } from "react"
import { useMobile } from "@/hooks/use-mobile"
import { ScrollArea } from "@/components/ui/scroll-area"

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { isOpen, close, toggle } = useSidebarStore()
  const isMobile = useMobile()

  // Fechar a sidebar automaticamente em dispositivos móveis após navegação
  useEffect(() => {
    if (isMobile) {
      close()
    }
  }, [pathname, isMobile, close])

  const navigateTo = (path: string) => {
    router.push(path)
    if (isMobile) {
      close()
    }
  }

  // Versão móvel da sidebar
  if (isMobile) {
    return (
      <>
        {/* Botão flutuante para abrir o menu em dispositivos móveis */}
        <Button
          variant="default"
          size="icon"
          onClick={toggle}
          className="fixed bottom-4 right-4 z-50 h-12 w-12 rounded-full shadow-lg"
          aria-label="Menu"
        >
          <Menu className="h-6 w-6" />
        </Button>

        {/* Overlay para dispositivos móveis */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
            onClick={() => close()}
            aria-hidden="true"
          />
        )}

        {/* Menu móvel deslizante */}
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-[80%] max-w-[300px] bg-background border-r shadow-lg transform transition-transform duration-200 ease-in-out",
            isOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-16 items-center justify-between border-b px-4">
            <h2 className="text-lg font-semibold">Café Management</h2>
            <Button variant="ghost" size="icon" onClick={close} className="h-8 w-8">
              <X className="h-5 w-5" />
            </Button>
          </div>

          <ScrollArea className="h-[calc(100vh-4rem)]">
            <div className="p-4">
              <nav className="grid gap-2">
                <Button
                  variant={pathname === "/dashboard" ? "default" : "ghost"}
                  className="w-full justify-start gap-3 h-12 text-base"
                  onClick={() => navigateTo("/dashboard")}
                >
                  <Home className="h-5 w-5" />
                  Dashboard
                </Button>
                <Button
                  variant={pathname.startsWith("/insumos") ? "default" : "ghost"}
                  className="w-full justify-start gap-3 h-12 text-base"
                  onClick={() => navigateTo("/insumos")}
                >
                  <Package className="h-5 w-5" />
                  Insumos
                </Button>
                <Button
                  variant={pathname.startsWith("/produtos") ? "default" : "ghost"}
                  className="w-full justify-start gap-3 h-12 text-base"
                  onClick={() => navigateTo("/produtos")}
                >
                  <Coffee className="h-5 w-5" />
                  Produtos
                </Button>
                <Button
                  variant={pathname.startsWith("/custos-fixos") ? "default" : "ghost"}
                  className="w-full justify-start gap-3 h-12 text-base"
                  onClick={() => navigateTo("/custos-fixos")}
                >
                  <DollarSign className="h-5 w-5" />
                  Custos Fixos
                </Button>
                <Button
                  variant={pathname.startsWith("/ponto-equilibrio") ? "default" : "ghost"}
                  className="w-full justify-start gap-3 h-12 text-base"
                  onClick={() => navigateTo("/ponto-equilibrio")}
                >
                  <BarChart className="h-5 w-5" />
                  Ponto de Equilíbrio
                </Button>
                <Button
                  variant={pathname.startsWith("/relatorios") ? "default" : "ghost"}
                  className="w-full justify-start gap-3 h-12 text-base"
                  onClick={() => navigateTo("/relatorios")}
                >
                  <FileText className="h-5 w-5" />
                  Relatórios
                </Button>
              </nav>

              <div className="mt-6 pt-6 border-t">
                <p className="text-sm text-muted-foreground mb-3">Ações rápidas</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    className="w-full justify-center"
                    onClick={() => navigateTo("/insumos/novo")}
                  >
                    Novo Insumo
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-center"
                    onClick={() => navigateTo("/produtos/novo")}
                  >
                    Novo Produto
                  </Button>
                </div>
              </div>
            </div>
          </ScrollArea>
        </div>
      </>
    )
  }

  // Versão desktop da sidebar - corrigida para não deixar espaço quando fechada
  return (
    <div
      className={cn(
        "border-r bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-20 w-60 fixed md:sticky h-[calc(100vh-4rem)] top-16 left-0 overflow-y-auto transition-all duration-300 ease-in-out",
        !isOpen && "w-0 border-r-0 overflow-hidden",
      )}
    >
      <div className="flex h-full flex-col gap-2 p-4">
        <div className="flex-1 space-y-2">
          <nav className="grid gap-1">
            <Button
              variant="ghost"
              className={cn("flex w-full items-center justify-start gap-2", pathname === "/dashboard" && "bg-muted")}
              onClick={() => navigateTo("/dashboard")}
            >
              <Home className="h-4 w-4" />
              Dashboard
            </Button>
            <Button
              variant="ghost"
              className={cn(
                "flex w-full items-center justify-start gap-2",
                pathname.startsWith("/insumos") && "bg-muted",
              )}
              onClick={() => navigateTo("/insumos")}
            >
              <Package className="h-4 w-4" />
              Insumos
            </Button>
            <Button
              variant="ghost"
              className={cn(
                "flex w-full items-center justify-start gap-2",
                pathname.startsWith("/produtos") && "bg-muted",
              )}
              onClick={() => navigateTo("/produtos")}
            >
              <Coffee className="h-4 w-4" />
              Produtos
            </Button>
            <Button
              variant="ghost"
              className={cn(
                "flex w-full items-center justify-start gap-2",
                pathname.startsWith("/custos-fixos") && "bg-muted",
              )}
              onClick={() => navigateTo("/custos-fixos")}
            >
              <DollarSign className="h-4 w-4" />
              Custos Fixos
            </Button>
            <Button
              variant="ghost"
              className={cn(
                "flex w-full items-center justify-start gap-2",
                pathname.startsWith("/ponto-equilibrio") && "bg-muted",
              )}
              onClick={() => navigateTo("/ponto-equilibrio")}
            >
              <BarChart className="h-4 w-4" />
              Ponto de Equilíbrio
            </Button>
            <Button
              variant="ghost"
              className={cn(
                "flex w-full items-center justify-start gap-2",
                pathname.startsWith("/relatorios") && "bg-muted",
              )}
              onClick={() => navigateTo("/relatorios")}
            >
              <FileText className="h-4 w-4" />
              Relatórios
            </Button>
          </nav>
        </div>
      </div>
    </div>
  )
}
