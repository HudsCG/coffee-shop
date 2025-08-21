"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useMobile } from "@/hooks/use-mobile"
import { ChevronLeft, ChevronRight, ArrowLeftRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface ResponsiveTableWrapperProps {
  children: React.ReactNode
  className?: string
}

export function ResponsiveTableWrapper({ children, className }: ResponsiveTableWrapperProps) {
  const isMobile = useMobile()
  const [scrollMode, setScrollMode] = useState<"horizontal" | "vertical">("vertical")

  if (!isMobile) {
    return <div className={className}>{children}</div>
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setScrollMode(scrollMode === "horizontal" ? "vertical" : "horizontal")}
          className="text-xs flex items-center gap-1"
        >
          <ArrowLeftRight className="h-3 w-3" />
          {scrollMode === "horizontal" ? "Modo vertical" : "Modo horizontal"}
        </Button>
      </div>

      <div
        className={cn(
          "relative border rounded-md",
          scrollMode === "horizontal" ? "overflow-x-auto" : "overflow-x-hidden",
          className,
        )}
      >
        {scrollMode === "horizontal" ? (
          // Modo de rolagem horizontal
          <div className="min-w-full">{children}</div>
        ) : (
          // Modo de rolagem vertical com indicadores
          <div className="relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 z-10">
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-background/80 shadow-sm">
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 z-10">
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-background/80 shadow-sm">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="overflow-x-auto scrollbar-hide">{children}</div>
          </div>
        )}
      </div>

      {scrollMode === "vertical" && (
        <p className="text-xs text-muted-foreground text-center">Deslize para ver mais colunas</p>
      )}
    </div>
  )
}
