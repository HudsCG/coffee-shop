"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { BreakEvenAnalysis } from "@/components/break-even-analysis"
import { getTotalFixedCosts } from "@/lib/storage"

export default function BreakEvenPointPage() {
  const router = useRouter()
  const [totalFixedCosts, setTotalFixedCosts] = useState(0)

  useEffect(() => {
    setTotalFixedCosts(getTotalFixedCosts())
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Button variant="outline" onClick={() => router.back()} className="mr-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Ponto de Equilíbrio</h1>
        </div>
        <Button onClick={() => router.push("/custos-fixos")}>Gerenciar Custos Fixos</Button>
      </div>

      {totalFixedCosts === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Custos Fixos Não Encontrados</CardTitle>
            <CardDescription>
              Para calcular o ponto de equilíbrio, é necessário cadastrar os custos fixos do seu negócio.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/custos-fixos/novo")}>Cadastrar Custos Fixos</Button>
          </CardContent>
        </Card>
      ) : (
        <BreakEvenAnalysis />
      )}
    </div>
  )
}
