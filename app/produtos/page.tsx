"use client"

import { useEffect, useState } from "react"
import { ProductsTable } from "@/components/tables/products-table"
import { initializeData } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

export default function ProductsPage() {
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  // Inicializar dados
  useEffect(() => {
    initializeData()
  }, [])

  const handleAddNew = () => {
    // Usar o caminho completo para evitar ambiguidades
    router.push("/produtos/novo")
  }

  // Lista de categorias disponíveis
  const productCategories = ["Bebidas Quentes", "Bebidas Geladas", "Bebidas LacFree", "Café Coado (3ª onda)"]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Produtos</h1>
        <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Novo Produto
        </Button>
      </div>

      {/* Adicionar filtro de categoria */}
      <div className="flex items-center gap-4">
        <div className="w-64">
          <Label htmlFor="category-filter" className="mb-1 block">
            Filtrar por categoria
          </Label>
          <Select onValueChange={(value) => setSelectedCategory(value === "all" ? null : value)} defaultValue="all">
            <SelectTrigger id="category-filter">
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {productCategories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <ProductsTable categoryFilter={selectedCategory} />
    </div>
  )
}
