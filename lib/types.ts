// Tipos para insumos
export interface Supply {
  id: string
  name: string

  // Novos campos para o sistema de unidades
  purchaseUnit: string // Unidade de compra (kg, L, caixa)
  usageUnit: string // Unidade de uso (g, ml, unidade)
  conversionFactor: number // Fator de conversão (1000 para kg→g)
  purchasePrice: number // Preço de compra (por unidade de compra)
  purchaseQuantity: number // Quantidade de compra (ex: 1kg, 5L)

  // Campo calculado automaticamente
  usageUnitCost: number // Custo por unidade de uso (calculado)

  supplier?: string
  category: string
  createdAt: string
  updatedAt: string
}

export type SupplyFormData = Omit<Supply, "id" | "usageUnitCost" | "createdAt" | "updatedAt">

// Tipos para produtos
export interface ProductSupply {
  supplyId: string
  quantity: number
}

export interface Product {
  id: string
  name: string
  volume: string
  preparation: string
  estimatedCost: number
  suggestedPrice: number
  margin: number
  contributionMargin: number
  supplies: ProductSupply[]
  category: string
  createdAt: string
  updatedAt: string
}

export type ProductFormData = Omit<
  Product,
  "id" | "estimatedCost" | "margin" | "contributionMargin" | "createdAt" | "updatedAt"
> & {
  supplies: ProductSupply[]
}

// Novo tipo para custos fixos
export interface FixedCost {
  id: string
  name: string
  amount: number
  category: string
  description?: string
  createdAt: string
  updatedAt: string
}

export type FixedCostFormData = Omit<FixedCost, "id" | "createdAt" | "updatedAt">

// Categorias de custos fixos
export const FIXED_COST_CATEGORIES = [
  "Aluguel",
  "Salários",
  "Energia",
  "Água",
  "Internet",
  "Telefone",
  "Impostos",
  "Marketing",
  "Manutenção",
  "Seguros",
  "Outros",
]

// Tipo para o ponto de equilíbrio
export interface BreakEvenPoint {
  totalFixedCosts: number
  products: {
    id: string
    name: string
    contributionMargin: number
    unitsToBreakEven: number
    revenueToBreakEven: number
    percentageOfTotal: number
  }[]
  weightedContributionMargin: number
  totalUnitsToBreakEven: number
  totalRevenueToBreakEven: number
}
