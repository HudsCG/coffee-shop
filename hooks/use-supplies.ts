import { useLocalStorage } from "./use-local-storage"
import type { Supply } from "@/lib/types"
import { generateId, calculateUsageUnitCost } from "@/lib/storage"

// Hook para gerenciar insumos
export function useSupplies() {
  const [supplies, setSupplies] = useLocalStorage<Supply[]>("cafe-management-supplies", [])

  // Obter um insumo pelo ID
  const getSupplyById = (id: string) => supplies.find((supply) => supply.id === id)

  // Adicionar um novo insumo
  const addSupply = (supplyData: Omit<Supply, "id" | "usageUnitCost" | "createdAt" | "updatedAt">) => {
    const now = new Date().toISOString()
    const usageUnitCost = calculateUsageUnitCost(supplyData.purchasePrice, supplyData.conversionFactor)

    const newSupply: Supply = {
      ...supplyData,
      id: generateId(),
      usageUnitCost,
      createdAt: now,
      updatedAt: now,
    }

    setSupplies([...supplies, newSupply])
    return newSupply
  }

  // Atualizar um insumo existente
  const updateSupply = (id: string, supplyData: Omit<Supply, "id" | "usageUnitCost" | "createdAt" | "updatedAt">) => {
    const supplyIndex = supplies.findIndex((supply) => supply.id === id)

    if (supplyIndex === -1) return null

    const existingSupply = supplies[supplyIndex]
    const usageUnitCost = calculateUsageUnitCost(supplyData.purchasePrice, supplyData.conversionFactor)

    const updatedSupply: Supply = {
      ...supplyData,
      id,
      usageUnitCost,
      createdAt: existingSupply.createdAt,
      updatedAt: new Date().toISOString(),
    }

    const updatedSupplies = [...supplies]
    updatedSupplies[supplyIndex] = updatedSupply

    setSupplies(updatedSupplies)
    return updatedSupply
  }

  // Remover um insumo
  const removeSupply = (id: string) => {
    const filteredSupplies = supplies.filter((supply) => supply.id !== id)

    if (filteredSupplies.length === supplies.length) {
      return false
    }

    setSupplies(filteredSupplies)
    return true
  }

  return {
    supplies,
    getSupplyById,
    addSupply,
    updateSupply,
    removeSupply,
  }
}
