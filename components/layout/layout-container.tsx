"use client"

import type React from "react"
import { cn } from "@/lib/utils"
import { useSidebarStore } from "@/lib/store"
import { useMobile } from "@/hooks/use-mobile"

interface LayoutContainerProps {
  children: React.ReactNode
}

export function LayoutContainer({ children }: LayoutContainerProps) {
  const { isOpen } = useSidebarStore()
  const isMobile = useMobile()

  return (
    <main
      className={cn(
        "flex-1 transition-all duration-300 ease-in-out",
        // Em dispositivos móveis, usar padding menor
        isMobile ? "p-2" : "p-4",
        // Não aplicar margem esquerda em nenhum caso - corrige o espaço extra
        "ml-0",
      )}
    >
      {children}
    </main>
  )
}
