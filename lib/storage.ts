import type { Supply, Product, FixedCost, BreakEvenPoint } from "@/lib/types"

// Cache em memória para reduzir operações de localStorage
let suppliesCache: Supply[] | null = null
let productsCache: Product[] | null = null
let fixedCostsCache: FixedCost[] | null = null

// Função para limpar o cache quando necessário
function clearCache() {
  suppliesCache = null
  productsCache = null
  fixedCostsCache = null
}

// Chaves para localStorage
const SUPPLIES_KEY = "cafe-management-supplies"
const PRODUCTS_KEY = "cafe-management-products"
const FIXED_COSTS_KEY = "cafe-management-fixed-costs"

// Funções auxiliares para gerar IDs únicos
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}

// Função para calcular o custo por unidade de uso
export function calculateUsageUnitCost(purchasePrice: number, conversionFactor: number): number {
  if (conversionFactor <= 0) return 0
  return purchasePrice / conversionFactor
}

// Funções para insumos

// Função para validar dados de insumo
function validateSupply(supply: Omit<Supply, "id" | "usageUnitCost" | "createdAt" | "updatedAt">): boolean {
  // Verificar campos obrigatórios
  if (!supply.name || !supply.purchaseUnit || !supply.usageUnit || !supply.category) {
    console.error("Campos obrigatórios faltando no insumo")
    return false
  }

  // Verificar valores numéricos
  if (supply.purchasePrice <= 0 || supply.conversionFactor <= 0 || supply.purchaseQuantity <= 0) {
    console.error("Valores numéricos inválidos no insumo")
    return false
  }

  return true
}

export function getSupplies(): Supply[] {
  if (typeof window === "undefined") return []

  // Usar cache se disponível
  if (suppliesCache !== null) {
    return suppliesCache
  }

  const storedSupplies = localStorage.getItem(SUPPLIES_KEY)
  if (!storedSupplies) return []

  try {
    suppliesCache = JSON.parse(storedSupplies)
    return suppliesCache
  } catch (error) {
    console.error("Erro ao carregar insumos:", error)
    return []
  }
}

export function getSupplyById(id: string): Supply | undefined {
  const supplies = getSupplies()
  return supplies.find((supply) => supply.id === id)
}

// Verificar a função saveSupply para garantir que está funcionando corretamente
export function saveSupply(supply: Omit<Supply, "id" | "usageUnitCost" | "createdAt" | "updatedAt">): Supply | null {
  // Validar dados antes de salvar
  if (!validateSupply(supply)) {
    return null
  }

  const supplies = getSupplies()
  const now = new Date().toISOString()

  // Calcular o custo por unidade de uso
  const usageUnitCost = calculateUsageUnitCost(supply.purchasePrice, supply.conversionFactor)

  const newSupply: Supply = {
    ...supply,
    id: generateId(),
    usageUnitCost,
    createdAt: now,
    updatedAt: now,
  }

  localStorage.setItem(SUPPLIES_KEY, JSON.stringify([...supplies, newSupply]))
  suppliesCache = [...supplies, newSupply]
  return newSupply
}

export function updateSupply(
  id: string,
  updatedSupply: Omit<Supply, "id" | "usageUnitCost" | "createdAt" | "updatedAt">,
): Supply | null {
  // Obter todos os insumos
  const supplies = getSupplies()

  // Encontrar o índice do insumo a ser atualizado
  const supplyIndex = supplies.findIndex((supply) => supply.id === id)

  // Se não encontrar, retornar null
  if (supplyIndex === -1) return null

  // Obter o insumo existente
  const existingSupply = supplies[supplyIndex]

  // Calcular o novo custo por unidade de uso
  const usageUnitCost = calculateUsageUnitCost(updatedSupply.purchasePrice, updatedSupply.conversionFactor)

  // Criar o objeto atualizado
  const updatedSupplyData: Supply = {
    ...updatedSupply,
    id,
    usageUnitCost,
    createdAt: existingSupply.createdAt,
    updatedAt: new Date().toISOString(),
  }

  // Atualizar o array de insumos
  supplies[supplyIndex] = updatedSupplyData

  // Salvar no localStorage
  localStorage.setItem(SUPPLIES_KEY, JSON.stringify(supplies))
  suppliesCache = supplies

  // Atualizar produtos que usam este insumo
  updateProductsWithSupply(id)

  // Retornar o insumo atualizado
  return updatedSupplyData
}

// Função para atualizar produtos que usam um determinado insumo
function updateProductsWithSupply(supplyId: string): void {
  const products = getProducts()
  let updated = false

  const updatedProducts = products.map((product) => {
    // Verificar se o produto usa este insumo
    if (product.supplies.some((s) => s.supplyId === supplyId)) {
      // Recalcular o custo estimado
      const estimatedCost = calculateProductCost(product.supplies)
      const margin = calculateMargin(estimatedCost, product.suggestedPrice)
      const contributionMargin = calculateContributionMargin(estimatedCost, product.suggestedPrice)

      updated = true

      return {
        ...product,
        estimatedCost,
        margin,
        contributionMargin,
        updatedAt: new Date().toISOString(),
      }
    }

    return product
  })

  if (updated) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updatedProducts))
  }
}

export function deleteSupply(id: string): boolean {
  const supplies = getSupplies()
  const filteredSupplies = supplies.filter((supply) => supply.id !== id)

  if (filteredSupplies.length === supplies.length) {
    return false // Nenhum item foi removido
  }

  localStorage.setItem(SUPPLIES_KEY, JSON.stringify(filteredSupplies))
  suppliesCache = filteredSupplies

  // Também precisamos atualizar os produtos que usam este insumo
  const products = getProducts()
  const updatedProducts = products.map((product) => {
    // Remover o insumo excluído dos produtos
    const updatedSupplies = product.supplies.filter((s) => s.supplyId !== id)

    // Se o produto não tiver mais insumos, mantenha pelo menos um vazio
    if (updatedSupplies.length === 0) {
      return product
    }

    // Recalcular o custo estimado
    const estimatedCost = calculateProductCost(updatedSupplies)
    const margin = calculateMargin(estimatedCost, product.suggestedPrice)
    const contributionMargin = calculateContributionMargin(estimatedCost, product.suggestedPrice)

    return {
      ...product,
      supplies: updatedSupplies,
      estimatedCost,
      margin,
      contributionMargin,
      updatedAt: new Date().toISOString(),
    }
  })

  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updatedProducts))

  return true
}

// Funções para produtos

// Função para validar dados de produto
function validateProduct(
  product: Omit<Product, "id" | "estimatedCost" | "margin" | "contributionMargin" | "createdAt" | "updatedAt">,
): boolean {
  // Verificar campos obrigatórios
  if (!product.name || !product.volume || !product.preparation || !product.category) {
    console.error("Campos obrigatórios faltando no produto")
    return false
  }

  // Verificar valores numéricos
  if (product.suggestedPrice <= 0) {
    console.error("Preço sugerido inválido no produto")
    return false
  }

  // Verificar insumos
  if (!product.supplies || product.supplies.length === 0) {
    console.error("Produto deve ter pelo menos um insumo")
    return false
  }

  // Verificar cada insumo
  for (const supply of product.supplies) {
    if (!supply.supplyId || supply.quantity <= 0) {
      console.error("Dados de insumo inválidos no produto")
      return false
    }
  }

  return true
}

export function getProducts(): Product[] {
  if (typeof window === "undefined") return []

  // Usar cache se disponível
  if (productsCache !== null) {
    return productsCache
  }

  const storedProducts = localStorage.getItem(PRODUCTS_KEY)
  if (!storedProducts) return []

  try {
    productsCache = JSON.parse(storedProducts)
    return productsCache
  } catch (error) {
    console.error("Erro ao carregar produtos:", error)
    return []
  }
}

export function getProductById(id: string): Product | undefined {
  const products = getProducts()
  return products.find((product) => product.id === id)
}

export function calculateProductCost(productSupplies: { supplyId: string; quantity: number }[]): number {
  const supplies = getSupplies()

  let totalCost = 0
  productSupplies.forEach((ps) => {
    const supply = supplies.find((s) => s.id === ps.supplyId)
    if (supply) {
      // Usar o custo por unidade de uso para o cálculo
      totalCost += supply.usageUnitCost * ps.quantity
    }
  })

  // Arredondar para 2 casas decimais
  return Math.round(totalCost * 100) / 100
}

export function calculateMargin(cost: number, price: number): number {
  if (price <= 0 || cost <= 0) return 0
  const margin = ((price - cost) / price) * 100
  return Math.round(margin * 100) / 100
}

// Nova função para calcular a margem de contribuição em R$
export function calculateContributionMargin(cost: number, price: number): number {
  return Math.round((price - cost) * 100) / 100 // Arredondado para 2 casas decimais
}

export function saveProduct(
  product: Omit<Product, "id" | "estimatedCost" | "margin" | "contributionMargin" | "createdAt" | "updatedAt">,
): Product | null {
  // Validar dados antes de salvar
  if (!validateProduct(product)) {
    return null
  }

  const products = getProducts()
  const now = new Date().toISOString()

  const estimatedCost = calculateProductCost(product.supplies)
  const margin = calculateMargin(estimatedCost, product.suggestedPrice)
  const contributionMargin = calculateContributionMargin(estimatedCost, product.suggestedPrice)

  const newProduct: Product = {
    ...product,
    id: generateId(),
    estimatedCost,
    margin,
    contributionMargin,
    createdAt: now,
    updatedAt: now,
  }

  localStorage.setItem(PRODUCTS_KEY, JSON.stringify([...products, newProduct]))
  productsCache = [...products, newProduct]
  return newProduct
}

export function updateProduct(
  id: string,
  updatedProduct: Omit<Product, "id" | "estimatedCost" | "margin" | "contributionMargin" | "createdAt" | "updatedAt">,
): Product | null {
  const products = getProducts()
  const productIndex = products.findIndex((product) => product.id === id)

  if (productIndex === -1) return null

  const existingProduct = products[productIndex]
  const now = new Date().toISOString()

  // Garantir que os valores numéricos sejam números válidos
  const suggestedPrice = Number(updatedProduct.suggestedPrice)

  // Recalcular o custo estimado e a margem
  const estimatedCost = calculateProductCost(updatedProduct.supplies)
  const margin = calculateMargin(estimatedCost, suggestedPrice)
  const contributionMargin = calculateContributionMargin(estimatedCost, suggestedPrice)

  const updatedProductData: Product = {
    ...updatedProduct,
    id,
    estimatedCost,
    margin,
    contributionMargin,
    suggestedPrice, // Garantir que o preço sugerido seja um número
    createdAt: existingProduct.createdAt,
    updatedAt: now,
  }

  products[productIndex] = updatedProductData
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products))
  productsCache = products

  return updatedProductData
}

export function deleteProduct(id: string): boolean {
  const products = getProducts()
  const filteredProducts = products.filter((product) => product.id !== id)

  if (filteredProducts.length === products.length) {
    return false // Nenhum item foi removido
  }

  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(filteredProducts))
  productsCache = filteredProducts
  return true
}

// Funções para custos fixos

export function getFixedCosts(): FixedCost[] {
  if (typeof window === "undefined") return []

  // Usar cache se disponível
  if (fixedCostsCache !== null) {
    return fixedCostsCache
  }

  const storedFixedCosts = localStorage.getItem(FIXED_COSTS_KEY)
  if (!storedFixedCosts) return []

  try {
    fixedCostsCache = JSON.parse(storedFixedCosts)
    return fixedCostsCache
  } catch (error) {
    console.error("Erro ao carregar custos fixos:", error)
    return []
  }
}

export function getFixedCostById(id: string): FixedCost | undefined {
  const fixedCosts = getFixedCosts()
  return fixedCosts.find((cost) => cost.id === id)
}

export function saveFixedCost(fixedCost: Omit<FixedCost, "id" | "createdAt" | "updatedAt">): FixedCost | null {
  // Validar dados antes de salvar
  if (!fixedCost.name || !fixedCost.category) {
    console.error("Dados inválidos para custo fixo: nome ou categoria ausentes")
    return null
  }

  // Garantir que o valor seja positivo
  if (fixedCost.amount <= 0) {
    console.error("Dados inválidos para custo fixo: valor deve ser positivo")
    return null
  }

  const fixedCosts = getFixedCosts()
  const now = new Date().toISOString()

  const newFixedCost: FixedCost = {
    ...fixedCost,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  }

  localStorage.setItem(FIXED_COSTS_KEY, JSON.stringify([...fixedCosts, newFixedCost]))
  fixedCostsCache = [...fixedCosts, newFixedCost]
  return newFixedCost
}

export function updateFixedCost(
  id: string,
  updatedFixedCost: Omit<FixedCost, "id" | "createdAt" | "updatedAt">,
): FixedCost | null {
  const fixedCosts = getFixedCosts()
  const costIndex = fixedCosts.findIndex((cost) => cost.id === id)

  if (costIndex === -1) return null

  // Validar dados antes de atualizar
  if (!updatedFixedCost.name || !updatedFixedCost.category || updatedFixedCost.amount <= 0) {
    console.error("Dados inválidos para custo fixo")
    return null
  }

  const existingCost = fixedCosts[costIndex]
  const now = new Date().toISOString()

  const updatedCostData: FixedCost = {
    ...updatedFixedCost,
    id,
    createdAt: existingCost.createdAt,
    updatedAt: now,
  }

  fixedCosts[costIndex] = updatedCostData
  localStorage.setItem(FIXED_COSTS_KEY, JSON.stringify(fixedCosts))
  fixedCostsCache = fixedCosts

  return updatedCostData
}

export function deleteFixedCost(id: string): boolean {
  const fixedCosts = getFixedCosts()
  const filteredCosts = fixedCosts.filter((cost) => cost.id !== id)

  if (filteredCosts.length === fixedCosts.length) {
    return false // Nenhum item foi removido
  }

  localStorage.setItem(FIXED_COSTS_KEY, JSON.stringify(filteredCosts))
  fixedCostsCache = filteredCosts
  return true
}

export function getTotalFixedCosts(): number {
  const fixedCosts = getFixedCosts()
  return fixedCosts.reduce((total, cost) => total + cost.amount, 0)
}

// Funções para ponto de equilíbrio

export function calculateBreakEvenPoint(): BreakEvenPoint {
  const products = getProducts()
  const totalFixedCosts = getTotalFixedCosts()

  // Se não houver produtos ou custos fixos, retornar valores padrão
  if (products.length === 0 || totalFixedCosts === 0) {
    return {
      totalFixedCosts,
      products: [],
      weightedContributionMargin: 0,
      totalUnitsToBreakEven: 0,
      totalRevenueToBreakEven: 0,
    }
  }

  // Calcular a margem de contribuição média ponderada
  // Assumimos uma distribuição igual de vendas entre os produtos
  const weightedContributionMargin =
    products.reduce((sum, product) => sum + product.contributionMargin, 0) / products.length

  // Calcular o número total de unidades necessárias para atingir o ponto de equilíbrio
  const totalUnitsToBreakEven = weightedContributionMargin > 0 ? totalFixedCosts / weightedContributionMargin : 0

  // Calcular o número de unidades de cada produto necessárias para atingir o ponto de equilíbrio
  const productBreakEven = products.map((product) => {
    // Distribuir as unidades proporcionalmente entre os produtos
    const unitsToBreakEven = totalUnitsToBreakEven / products.length
    const revenueToBreakEven = unitsToBreakEven * product.suggestedPrice
    const percentageOfTotal = (product.contributionMargin / weightedContributionMargin) * (1 / products.length) * 100

    return {
      id: product.id,
      name: product.name,
      contributionMargin: product.contributionMargin,
      unitsToBreakEven: Math.ceil(unitsToBreakEven),
      revenueToBreakEven: Math.round(revenueToBreakEven * 100) / 100,
      percentageOfTotal: Math.round(percentageOfTotal * 100) / 100,
    }
  })

  // Calcular a receita total necessária para atingir o ponto de equilíbrio
  const totalRevenueToBreakEven = productBreakEven.reduce((sum, product) => sum + product.revenueToBreakEven, 0)

  return {
    totalFixedCosts,
    products: productBreakEven,
    weightedContributionMargin,
    totalUnitsToBreakEven: Math.ceil(totalUnitsToBreakEven),
    totalRevenueToBreakEven: Math.round(totalRevenueToBreakEven * 100) / 100,
  }
}

// Limpar dados existentes
export function clearAllData(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(SUPPLIES_KEY)
  localStorage.removeItem(PRODUCTS_KEY)
  localStorage.removeItem(FIXED_COSTS_KEY)
  clearCache()
}

// Função para migrar produtos existentes para incluir a margem de contribuição
export function migrateProductsToAddContributionMargin(): void {
  const products = getProducts()

  // Verificar se já existe o campo contributionMargin
  if (products.length > 0 && "contributionMargin" in products[0]) {
    return // Já migrado
  }

  const updatedProducts = products.map((product) => ({
    ...product,
    contributionMargin: calculateContributionMargin(product.estimatedCost, product.suggestedPrice),
  }))

  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updatedProducts))
  productsCache = updatedProducts
}

// Inicializar dados de exemplo se não existirem
export function initializeData(): void {
  if (typeof window === "undefined") return

  // Verificar se já existem dados
  const existingSupplies = getSupplies()
  const existingProducts = getProducts()
  const existingFixedCosts = getFixedCosts()

  // Migrar produtos existentes para incluir a margem de contribuição
  if (existingProducts.length > 0) {
    migrateProductsToAddContributionMargin()

    // Se já existem produtos, mas não têm categoria, adicionar "Bebidas Quentes" como padrão
    if (!existingProducts[0].category) {
      const updatedProducts = existingProducts.map((product) => ({
        ...product,
        category: "Bebidas Quentes",
      }))
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updatedProducts))
    }

    // Se já existem dados, não inicializar novamente
    if (existingSupplies.length > 0) {
      return
    }
  }

  // Inicializar custos fixos de exemplo se não existirem
  if (existingFixedCosts.length === 0) {
    const now = new Date().toISOString()
    const sampleFixedCosts: FixedCost[] = [
      {
        id: "fc1",
        name: "Aluguel do Espaço",
        amount: 3500,
        category: "Aluguel",
        description: "Aluguel mensal do espaço da cafeteria",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "fc2",
        name: "Salários dos Baristas",
        amount: 5000,
        category: "Salários",
        description: "Salários mensais dos baristas (2 funcionários)",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "fc3",
        name: "Energia Elétrica",
        amount: 800,
        category: "Energia",
        description: "Conta mensal de energia elétrica",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "fc4",
        name: "Água",
        amount: 350,
        category: "Água",
        description: "Conta mensal de água",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "fc5",
        name: "Internet e Telefone",
        amount: 250,
        category: "Internet",
        description: "Serviço de internet e telefone",
        createdAt: now,
        updatedAt: now,
      },
    ]

    localStorage.setItem(FIXED_COSTS_KEY, JSON.stringify(sampleFixedCosts))
    fixedCostsCache = sampleFixedCosts
  }

  // Se já existem produtos e insumos, não inicializar novamente
  if (existingProducts.length > 0 && existingSupplies.length > 0) {
    return
  }

  // Limpar dados existentes
  clearAllData()

  // Criar novos insumos
  const now = new Date().toISOString()

  const newSupplies: Supply[] = [
    {
      id: "s1",
      name: "Café",
      purchaseUnit: "kg",
      usageUnit: "g",
      conversionFactor: 1000,
      purchasePrice: 120.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.12, // R$ 120,00 / 1000g = R$ 0,12 por grama
      supplier: "",
      category: "Café",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s2",
      name: "Cappuccino tradicional",
      purchaseUnit: "kg",
      usageUnit: "g",
      conversionFactor: 1000,
      purchasePrice: 60.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.06, // R$ 60,00 / 1000g = R$ 0,06 por grama
      supplier: "",
      category: "Pós",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s3",
      name: "Frappease Baunilha",
      purchaseUnit: "kg",
      usageUnit: "g",
      conversionFactor: 1000,
      purchasePrice: 58.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.058, // R$ 58,00 / 1000g = R$ 0,058 por grama
      supplier: "",
      category: "Pós",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s4",
      name: "Frappease Iogurte",
      purchaseUnit: "kg",
      usageUnit: "g",
      conversionFactor: 1000,
      purchasePrice: 70.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.07, // R$ 70,00 / 1000g = R$ 0,07 por grama
      supplier: "",
      category: "Pós",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s5",
      name: "Chocolate Cremoso DVG",
      purchaseUnit: "kg",
      usageUnit: "g",
      conversionFactor: 1050,
      purchasePrice: 85.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.081, // R$ 85,00 / 1050g = R$ 0,081 por grama
      supplier: "",
      category: "Chocolates",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s6",
      name: "Chai Latte",
      purchaseUnit: "pacote",
      usageUnit: "g",
      conversionFactor: 470,
      purchasePrice: 70.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.149, // R$ 70,00 / 470g = R$ 0,149 por grama
      supplier: "",
      category: "Pós",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s7",
      name: "Calda Chocolate DVG",
      purchaseUnit: "L",
      usageUnit: "ml",
      conversionFactor: 1300,
      purchasePrice: 75.3,
      purchaseQuantity: 1,
      usageUnitCost: 0.058, // R$ 75,30 / 1300ml = R$ 0,058 por ml
      supplier: "",
      category: "Caldas",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s8",
      name: "Essência Sabores",
      purchaseUnit: "frasco",
      usageUnit: "ml",
      conversionFactor: 750,
      purchasePrice: 51.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.068, // R$ 51,00 / 750ml = R$ 0,068 por ml
      supplier: "",
      category: "Essências",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s9",
      name: "Doce de leite",
      purchaseUnit: "pote",
      usageUnit: "g",
      conversionFactor: 500,
      purchasePrice: 15.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.03, // R$ 15,00 / 500g = R$ 0,03 por grama
      supplier: "",
      category: "Doces",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s10",
      name: "Leite Integral",
      purchaseUnit: "L",
      usageUnit: "ml",
      conversionFactor: 1000,
      purchasePrice: 6.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.006, // R$ 6,00 / 1000ml = R$ 0,006 por ml
      supplier: "",
      category: "Laticínios",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s11",
      name: "Leite Vegetal",
      purchaseUnit: "L",
      usageUnit: "ml",
      conversionFactor: 1000,
      purchasePrice: 17.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.017, // R$ 17,00 / 1000ml = R$ 0,017 por ml
      supplier: "",
      category: "Laticínios Vegetais",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s12",
      name: "Água com Gás",
      purchaseUnit: "garrafa",
      usageUnit: "ml",
      conversionFactor: 500,
      purchasePrice: 2.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.004, // R$ 2,00 / 500ml = R$ 0,004 por ml
      supplier: "",
      category: "Bebidas",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s13",
      name: "Chantilly",
      purchaseUnit: "kg",
      usageUnit: "g",
      conversionFactor: 1000,
      purchasePrice: 23.4,
      purchaseQuantity: 1,
      usageUnitCost: 0.0234, // R$ 23,40 / 1000g = R$ 0,0234 por grama
      supplier: "",
      category: "Laticínios",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s14",
      name: "Descartáveis 300 ml",
      purchaseUnit: "caixa",
      usageUnit: "unidade",
      conversionFactor: 100,
      purchasePrice: 134.0,
      purchaseQuantity: 1,
      usageUnitCost: 1.34, // R$ 134,00 / 100 = R$ 1,34 por unidade
      supplier: "",
      category: "Descartáveis",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s15",
      name: "Descartáveis 500 ml",
      purchaseUnit: "caixa",
      usageUnit: "unidade",
      conversionFactor: 100,
      purchasePrice: 188.0,
      purchaseQuantity: 1,
      usageUnitCost: 1.88, // R$ 188,00 / 100 = R$ 1,88 por unidade
      supplier: "",
      category: "Descartáveis",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s16",
      name: "Descartáveis 100 ml",
      purchaseUnit: "caixa",
      usageUnit: "unidade",
      conversionFactor: 100,
      purchasePrice: 53.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.53, // R$ 53,00 / 100 = R$ 0,53 por unidade
      supplier: "",
      category: "Descartáveis",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s17",
      name: "Descartáveis 90 ml",
      purchaseUnit: "caixa",
      usageUnit: "unidade",
      conversionFactor: 100,
      purchasePrice: 43.75,
      purchaseQuantity: 1,
      usageUnitCost: 0.4375, // R$ 43,75 / 100 = R$ 0,4375 por unidade
      supplier: "",
      category: "Descartáveis",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "s18",
      name: "Descartáveis 190 ml",
      purchaseUnit: "caixa",
      usageUnit: "unidade",
      conversionFactor: 100,
      purchasePrice: 82.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.82, // Valor estimado com base nos outros descartáveis
      supplier: "",
      category: "Descartáveis",
      createdAt: now,
      updatedAt: now,
    },
  ]

  localStorage.setItem(SUPPLIES_KEY, JSON.stringify(newSupplies))

  // Criar novos produtos
  const newProducts: Product[] = [
    {
      id: "p1",
      name: "Café Espresso",
      volume: "50ml",
      preparation:
        "1. Moer o café na granulometria fina\n2. Compactar o café no porta-filtro\n3. Extrair por 25-30 segundos",
      estimatedCost: 0.68,
      suggestedPrice: 5.0,
      margin: 86.4,
      contributionMargin: 4.32, // Novo campo: 5.0 - 0.68 = 4.32
      category: "Bebidas Quentes",
      supplies: [
        { supplyId: "s1", quantity: 10 }, // 10g de café
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "p2",
      name: "Café Espresso Duplo",
      volume: "100ml",
      preparation:
        "1. Moer o café na granulometria fina\n2. Compactar o café no porta-filtro\n3. Extrair por 25-30 segundos com mais água",
      estimatedCost: 1.22,
      suggestedPrice: 8.0,
      margin: 84.75,
      contributionMargin: 6.78, // Novo campo: 8.0 - 1.22 = 6.78
      category: "Bebidas Quentes",
      supplies: [
        { supplyId: "s1", quantity: 18 }, // 18g de café
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "p3",
      name: "Espresso Mineiro",
      volume: "60ml",
      preparation: "1. Preparar um espresso\n2. Adicionar doce de leite",
      estimatedCost: 1.52,
      suggestedPrice: 9.0,
      margin: 83.11,
      contributionMargin: 7.48, // Novo campo: 9.0 - 1.52 = 7.48
      category: "Bebidas Quentes",
      supplies: [
        { supplyId: "s1", quantity: 18 }, // 18g de café
        { supplyId: "s9", quantity: 10 }, // 10g de doce de leite
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "p4",
      name: "Cappuccino Italiano",
      volume: "190ml",
      preparation: "1. Preparar um espresso\n2. Aquecer e espumar o leite\n3. Adicionar o leite espumado ao espresso",
      estimatedCost: 1.98,
      suggestedPrice: 10.0,
      margin: 80.2,
      contributionMargin: 8.02, // Novo campo: 10.0 - 1.98 = 8.02
      category: "Bebidas Quentes",
      supplies: [
        { supplyId: "s1", quantity: 10 }, // 10g de café
        { supplyId: "s10", quantity: 100 }, // 100ml de leite
        { supplyId: "s18", quantity: 1 }, // 1 descartável 190ml
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "p5",
      name: "Cappuccino Tradicional",
      volume: "190ml",
      preparation: "1. Aquecer o leite\n2. Adicionar o pó de cappuccino\n3. Misturar bem",
      estimatedCost: 2.79,
      suggestedPrice: 12.0,
      margin: 76.75,
      contributionMargin: 9.21, // Novo campo: 12.0 - 2.79 = 9.21
      category: "Bebidas Quentes",
      supplies: [
        { supplyId: "s10", quantity: 100 }, // 100ml de leite
        { supplyId: "s2", quantity: 25 }, // 25g de cappuccino tradicional
        { supplyId: "s18", quantity: 1 }, // 1 descartável 190ml
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "p6",
      name: "Chocolate Quente",
      volume: "190ml",
      preparation: "1. Aquecer o leite\n2. Adicionar o chocolate em pó\n3. Misturar bem até dissolver completamente",
      estimatedCost: 3.36,
      suggestedPrice: 13.0,
      margin: 74.15,
      contributionMargin: 9.64, // Novo campo: 13.0 - 3.36 = 9.64
      category: "Bebidas Quentes",
      supplies: [
        { supplyId: "s10", quantity: 100 }, // 100ml de leite
        { supplyId: "s5", quantity: 25 }, // 25g de chocolate cremoso DVG
        { supplyId: "s18", quantity: 1 }, // 1 descartável 190ml
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "p7",
      name: "Chai Latte",
      volume: "190ml",
      preparation: "1. Aquecer o leite\n2. Adicionar o pó de chai\n3. Misturar bem",
      estimatedCost: 4.77,
      suggestedPrice: 15.0,
      margin: 68.2,
      contributionMargin: 10.23, // Novo campo: 15.0 - 4.77 = 10.23
      category: "Bebidas Quentes",
      supplies: [
        { supplyId: "s10", quantity: 100 }, // 100ml de leite
        { supplyId: "s6", quantity: 25 }, // 25g de chai latte
        { supplyId: "s18", quantity: 1 }, // 1 descartável 190ml
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "p8",
      name: "Mocha",
      volume: "190ml",
      preparation: "1. Preparar um espresso\n2. Adicionar calda de chocolate\n3. Adicionar leite quente e espumado",
      estimatedCost: 3.55,
      suggestedPrice: 14.0,
      margin: 74.64,
      contributionMargin: 10.45, // Novo campo: 14.0 - 3.55 = 10.45
      category: "Bebidas Quentes",
      supplies: [
        { supplyId: "s10", quantity: 100 }, // 100ml de leite
        { supplyId: "s1", quantity: 10 }, // 10g de café
        { supplyId: "s7", quantity: 25 }, // 3 pumps de calda (estimado em 25ml)
        { supplyId: "s18", quantity: 1 }, // 1 descartável 190ml
      ],
      createdAt: now,
      updatedAt: now,
    },
  ]

  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(newProducts))

  // Criar custos fixos de exemplo
  const newFixedCosts: FixedCost[] = [
    {
      id: "fc1",
      name: "Aluguel do Espaço",
      amount: 3500,
      category: "Aluguel",
      description: "Aluguel mensal do espaço da cafeteria",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "fc2",
      name: "Salários dos Baristas",
      amount: 5000,
      category: "Salários",
      description: "Salários mensais dos baristas (2 funcionários)",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "fc3",
      name: "Energia Elétrica",
      amount: 800,
      category: "Energia",
      description: "Conta mensal de energia elétrica",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "fc4",
      name: "Água",
      amount: 350,
      category: "Água",
      description: "Conta mensal de água",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "fc5",
      name: "Internet e Telefone",
      amount: 250,
      category: "Internet",
      description: "Serviço de internet e telefone",
      createdAt: now,
      updatedAt: now,
    },
  ]

  localStorage.setItem(FIXED_COSTS_KEY, JSON.stringify(newFixedCosts))
}
