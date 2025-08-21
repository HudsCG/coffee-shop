"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { calculateBreakEvenPoint } from "@/lib/storage"
import type { BreakEvenPoint } from "@/lib/types"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

export function BreakEvenAnalysis() {
  const [breakEvenData, setBreakEvenData] = useState<BreakEvenPoint | null>(null)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    // Calcular o ponto de equilíbrio
    const data = calculateBreakEvenPoint()
    setBreakEvenData(data)
  }, [])

  if (!breakEvenData) {
    return <div>Carregando análise...</div>
  }

  // Preparar dados para o gráfico de pizza
  const pieData = breakEvenData.products.map((product) => ({
    name: product.name,
    value: product.unitsToBreakEven,
  }))

  // Preparar dados para o gráfico de barras
  const barData = breakEvenData.products.map((product) => ({
    name: product.name,
    unidades: product.unitsToBreakEven,
    receita: product.revenueToBreakEven,
  }))

  // Cores para os gráficos
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8", "#FF6B6B", "#6B8E23", "#483D8B"]

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Análise de Ponto de Equilíbrio</CardTitle>
        <CardDescription>
          Baseado em custos fixos mensais de R$ {breakEvenData.totalFixedCosts.toFixed(2)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview" onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="products">Por Produto</TabsTrigger>
            <TabsTrigger value="charts">Gráficos</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Custos Fixos Mensais</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">R$ {breakEvenData.totalFixedCosts.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">Total de todos os custos fixos</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Margem de Contribuição Média</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">R$ {breakEvenData.weightedContributionMargin.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">Por unidade vendida</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Receita para Ponto de Equilíbrio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">R$ {breakEvenData.totalRevenueToBreakEven.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">Receita mensal necessária</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Resumo do Ponto de Equilíbrio</CardTitle>
                <CardDescription>
                  Para cobrir os custos fixos mensais de R$ {breakEvenData.totalFixedCosts.toFixed(2)}, você precisa
                  vender:
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">{breakEvenData.totalUnitsToBreakEven} unidades no total</div>
                <p className="text-sm text-muted-foreground mt-2">
                  Isso representa uma receita mensal de R$ {breakEvenData.totalRevenueToBreakEven.toFixed(2)}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products">
            <div className="rounded-md border">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="py-3 px-4 text-left">Produto</th>
                    <th className="py-3 px-4 text-right">Margem de Contribuição</th>
                    <th className="py-3 px-4 text-right">Unidades para Equilíbrio</th>
                    <th className="py-3 px-4 text-right">Receita para Equilíbrio</th>
                    <th className="py-3 px-4 text-right">% do Total</th>
                  </tr>
                </thead>
                <tbody>
                  {breakEvenData.products.map((product) => (
                    <tr key={product.id} className="border-b">
                      <td className="py-3 px-4">{product.name}</td>
                      <td className="py-3 px-4 text-right">R$ {product.contributionMargin.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right">{product.unitsToBreakEven}</td>
                      <td className="py-3 px-4 text-right">R$ {product.revenueToBreakEven.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right">{product.percentageOfTotal.toFixed(2)}%</td>
                    </tr>
                  ))}
                  <tr className="font-bold bg-muted/20">
                    <td className="py-3 px-4">Total</td>
                    <td className="py-3 px-4 text-right">
                      R$ {breakEvenData.weightedContributionMargin.toFixed(2)} (média)
                    </td>
                    <td className="py-3 px-4 text-right">{breakEvenData.totalUnitsToBreakEven}</td>
                    <td className="py-3 px-4 text-right">R$ {breakEvenData.totalRevenueToBreakEven.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right">100%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="charts" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Distribuição de Unidades</CardTitle>
                  <CardDescription>Unidades necessárias por produto para atingir o ponto de equilíbrio</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} unidades`, "Quantidade"]} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Unidades por Produto</CardTitle>
                  <CardDescription>Quantidade de cada produto para atingir o ponto de equilíbrio</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip
                        formatter={(value, name) => [value, name === "unidades" ? "Unidades" : "Receita (R$)"]}
                      />
                      <Legend />
                      <Bar dataKey="unidades" fill="#8884d8" name="Unidades" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Receita por Produto</CardTitle>
                <CardDescription>Receita necessária de cada produto para atingir o ponto de equilíbrio</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`R$ ${Number(value).toFixed(2)}`, "Receita"]} />
                    <Legend />
                    <Bar dataKey="receita" fill="#82ca9d" name="Receita (R$)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
