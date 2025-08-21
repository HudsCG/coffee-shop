import { useLocalStorage } from "./use-local-storage"
import { useSupplies } from "./use-supplies"
import type { Product, ProductSupply } from "@/lib/types"
import { generateId } from "@/lib/storage"

// Hook para gerenciar produtos
export function useProducts() {
  const [products, setProducts] = useLocalStorage<Product[]>("cafe-management-products", [])
  const { supplies } = useSupplies()

  // Calcular o custo de um produto com base nos insumos
  const calculateProductCost = (productSupplies: ProductSupply[]) => {
    let totalCost = 0

    productSupplies.forEach((ps) => {
      const supply = supplies.find((s) => s.id === ps.supplyId)
      if (supply) {
        totalCost += supply.usageUnitCost * ps.quantity
      }
    })

    return Math.round(totalCost * 100) / 100
  }

  // Calcular a margem de lucro
  const calculateMargin = (cost: number, price: number) => {
    if (price <= 0 || cost <= 0) return 0
    const margin = ((price - cost) / price) * 100
    return Math.round(margin * 100) / 100
  }

  // Obter um produto pelo ID
  const getProductById = (id: string) => products.find((product) => product.id === id)

  // Adicionar um novo produto
  const addProduct = (productData: Omit<Product, "id" | "estimatedCost" | "margin" | "createdAt" | "updatedAt">) => {
    const now = new Date().toISOString()
    const estimatedCost = calculateProductCost(productData.supplies)
    const margin = calculateMargin(estimatedCost, productData.suggestedPrice)

    const newProduct: Product = {
      ...productData,
      id: generateId(),
      estimatedCost,
      margin,
      createdAt: now,
      updatedAt: now,
    }

    setProducts([...products, newProduct])
    return newProduct
  }

  // Atualizar um produto existente
  const updateProduct = (
    id: string,
    productData: Omit<Product, "id" | "estimatedCost" | "margin" | "createdAt" | "updatedAt">,
  ) => {
    const productIndex = products.findIndex((product) => product.id === id)

    if (productIndex === -1) return null

    const existingProduct = products[productIndex]
    const estimatedCost = calculateProductCost(productData.supplies)
    const margin = calculateMargin(estimatedCost, productData.suggestedPrice)

    const updatedProduct: Product = {
      ...productData,
      id,
      estimatedCost,
      margin,
      createdAt: existingProduct.createdAt,
      updatedAt: new Date().toISOString(),
    }

    const updatedProducts = [...products]
    updatedProducts[productIndex] = updatedProduct

    setProducts(updatedProducts)
    return updatedProduct
  }

  // Remover um produto
  const removeProduct = (id: string) => {
    const filteredProducts = products.filter((product) => product.id !== id)

    if (filteredProducts.length === products.length) {
      return false
    }

    setProducts(filteredProducts)
    return true
  }

  // Atualizar produtos quando um insumo é modificado
  const updateProductsWithSupply = (supplyId: string) => {
    const updatedProducts = products.map((product) => {
      if (product.supplies.some((s) => s.supplyId === supplyId)) {
        const estimatedCost = calculateProductCost(product.supplies)
        const margin = calculateMargin(estimatedCost, product.suggestedPrice)

        return {
          ...product,
          estimatedCost,
          margin,
          updatedAt: new Date().toISOString(),
        }
      }

      return product
    })

    setProducts(updatedProducts)
  }

  return {
    products,
    getProductById,
    addProduct,
    updateProduct,
    removeProduct,
    calculateProductCost,
    calculateMargin,
    updateProductsWithSupply,
  }
}
