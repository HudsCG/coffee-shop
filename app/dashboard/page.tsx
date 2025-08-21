"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Overview } from "@/components/dashboard/overview" // Updated import path
import { RecentActivity } from "@/components/dashboard/recent-activity" // Updated import path
import { Coffee, Package, ShoppingCart, TrendingUp } from "lucide-react"
import { getProducts, getSupplies, initializeData } from "@/lib/storage"

export default function DashboardPage() {
  const [productCount, setProductCount] = useState(0)
  const [supplyCount, setSupplyCount] = useState(0)
  const [averageCost, setAverageCost] = useState(0)
  const [averageMargin, setAverageMargin] = useState(0)

  useEffect(() => {
    // Inicializar dados
    initializeData()

    // Carregar dados para o dashboard
    const products = getProducts()
    const supplies = getSupplies()

    setProductCount(products.length)
    setSupplyCount(supplies.length)

    // Calcular custo médio e margem média
    if (products.length > 0) {
      const totalCost = products.reduce((sum, product) => sum + product.estimatedCost, 0)
      const totalMargin = products.reduce((sum, product) => sum + product.margin, 0)

      setAverageCost(totalCost / products.length)
      setAverageMargin(totalMargin / products.length)
    }
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Produtos</CardTitle>
            <Coffee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{productCount}</div>
            <p className="text-xs text-muted-foreground">Produtos cadastrados no sistema</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Insumos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{supplyCount}</div>
            <p className="text-xs text-muted-foreground">Insumos cadastrados no sistema</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Custo Médio</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {averageCost.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Custo médio dos produtos</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Margem Média</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageMargin.toFixed(2)}%</div>
            <p className="text-xs text-muted-foreground">Margem média dos produtos</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Visão Geral</CardTitle>
            <CardDescription>Custos e preços dos produtos</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <Overview />
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Atividade Recente</CardTitle>
            <CardDescription>Últimas atualizações no sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <RecentActivity />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
