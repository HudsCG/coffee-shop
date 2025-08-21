"use client"

import { useEffect, useState } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getProducts, getSupplies } from "@/lib/storage"

export function RecentActivity() {
  const [activities, setActivities] = useState<{ text: string; time: string }[]>([])

  useEffect(() => {
    const products = getProducts()
    const supplies = getSupplies()

    // Criar atividades baseadas nos produtos e insumos
    const productActivities = products.slice(0, 2).map((product) => ({
      text: `Produto adicionado: ${product.name}`,
      time: "Recentemente",
    }))

    const supplyActivities = supplies.slice(0, 2).map((supply) => ({
      text: `Insumo adicionado: ${supply.name}`,
      time: "Recentemente",
    }))

    setActivities([
      ...productActivities,
      ...supplyActivities,
      {
        text: "Sistema inicializado com dados de exemplo",
        time: "Agora",
      },
    ])
  }, [])

  return (
    <div className="space-y-8">
      {activities.map((activity, index) => (
        <div key={index} className="flex items-center">
          <Avatar className="h-9 w-9">
            <AvatarFallback>CM</AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none">{activity.text}</p>
            <p className="text-sm text-muted-foreground">{activity.time}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
