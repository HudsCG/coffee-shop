"use client"

import { useEffect, useState } from "react"
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { getProducts } from "@/lib/storage"
import type { Product } from "@/lib/types"

export function Overview() {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    const products = getProducts()

    // Preparar dados para o gráfico
    const chartData = products.map((product: Product) => ({
      name: product.name,
      custo: Number.parseFloat(product.estimatedCost.toFixed(2)),
      preco: Number.parseFloat(product.suggestedPrice.toFixed(2)),
    }))

    setData(chartData)
  }, [])

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `R$${value}`}
        />
        <Tooltip formatter={(value) => [`R$ ${value}`, ""]} labelStyle={{ color: "#000" }} />
        <Legend />
        <Bar dataKey="custo" name="Custo" fill="#facc15" radius={[4, 4, 0, 0]} />
        <Bar dataKey="preco" name="Preço" fill="#f97316" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
