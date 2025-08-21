"use client"

import { useEffect, useState } from "react"
import { FixedCostsTable } from "@/components/tables/fixed-costs-table"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { initializeData } from "@/lib/storage"
import Link from "next/link"

export default function FixedCostsPage() {
  const router = useRouter()
  const [initialized, setInitialized] = useState(false)

  // Inicializar dados
  useEffect(() => {
    // Apenas inicializar os dados, sem atualizar o estado
    initializeData()
    setInitialized(true)
  }, [])

  const handleAddNew = () => {
    // Usar Link em vez de router.push para navegação mais estável
    router.push("/custos-fixos/novo")
  }

  if (!initialized) {
    return <div>Carregando...</div>
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Custos Fixos</h1>
        <Link href="/custos-fixos/novo">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Novo Custo Fixo
          </Button>
        </Link>
      </div>
      <FixedCostsTable />
    </div>
  )
}
