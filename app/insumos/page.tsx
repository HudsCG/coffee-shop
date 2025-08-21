"use client"

import { useEffect, useState } from "react"
import { SuppliesTable } from "@/components/tables/supplies-table"
import { getSupplies } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { useRouter } from "next/navigation"

export default function SuppliesPage() {
  const router = useRouter()
  const [initialized, setInitialized] = useState(false)

  // Verificar se já existem dados
  useEffect(() => {
    const supplies = getSupplies()
    setInitialized(supplies.length > 0)
  }, [])

  const handleAddNew = () => {
    // Usar o caminho completo para evitar ambiguidades
    router.push("/insumos/novo")
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Insumos</h1>
        <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Novo Insumo
        </Button>
      </div>
      <SuppliesTable />
    </div>
  )
}
