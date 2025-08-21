import { generateId, calculateUsageUnitCost, calculateProductCost, calculateMargin } from "@/lib/storage"

// Mock do localStorage
const mockSupplies = [
  {
    id: "s1",
    name: "Café",
    purchaseUnit: "kg",
    usageUnit: "g",
    conversionFactor: 1000,
    purchasePrice: 120.0,
    purchaseQuantity: 1,
    usageUnitCost: 0.12,
    supplier: "",
    category: "Café",
    createdAt: "2023-01-01T00:00:00.000Z",
    updatedAt: "2023-01-01T00:00:00.000Z",
  },
]

const mockProducts = [
  {
    id: "p1",
    name: "Café Espresso",
    volume: "50ml",
    preparation: "Preparar espresso",
    estimatedCost: 1.2,
    suggestedPrice: 5.0,
    margin: 76.0,
    supplies: [{ supplyId: "s1", quantity: 10 }],
    createdAt: "2023-01-01T00:00:00.000Z",
    updatedAt: "2023-01-01T00:00:00.000Z",
  },
]

// Mock do localStorage
jest.mock("lib/storage", () => {
  const originalModule = jest.requireActual("lib/storage")
  return {
    ...originalModule,
    getSupplies: jest.fn(() => mockSupplies),
    getProducts: jest.fn(() => mockProducts),
  }
})

describe("Storage Utility Functions", () => {
  beforeEach(() => {
    // Limpar mocks entre testes
    jest.clearAllMocks()

    // Configurar localStorage mock
    localStorage.clear()
    localStorage.setItem("cafe-management-supplies", JSON.stringify(mockSupplies))
    localStorage.setItem("cafe-management-products", JSON.stringify(mockProducts))
  })

  test("generateId should return a string with correct length", () => {
    const id = generateId()
    expect(typeof id).toBe("string")
    expect(id.length).toBe(7) // O ID gerado deve ter 7 caracteres
  })

  test("calculateUsageUnitCost should calculate correctly", () => {
    expect(calculateUsageUnitCost(100, 1000)).toBe(0.1)
    expect(calculateUsageUnitCost(50, 500)).toBe(0.1)
    expect(calculateUsageUnitCost(0, 100)).toBe(0)
    expect(calculateUsageUnitCost(100, 0)).toBe(0) // Divisão por zero
  })

  test("calculateMargin should calculate correctly", () => {
    expect(calculateMargin(80, 100)).toBeCloseTo(20)
    expect(calculateMargin(50, 100)).toBeCloseTo(50)
    expect(calculateMargin(0, 100)).toBeCloseTo(100)
    expect(calculateMargin(100, 0)).toBe(0) // Preço zero
    expect(calculateMargin(0, 0)).toBe(0) // Ambos zero
  })

  test("calculateProductCost should sum the cost of all supplies", () => {
    // Mock getSupplies para retornar dados de teste
    jest.spyOn(window.localStorage, "getItem").mockImplementation((key) => {
      if (key === "cafe-management-supplies") {
        return JSON.stringify(mockSupplies)
      }
      return null
    })

    const productSupplies = [
      { supplyId: "s1", quantity: 10 }, // 10g de café a 0.12 por g = 1.2
    ]

    const cost = calculateProductCost(productSupplies)
    expect(cost).toBeCloseTo(1.2)
  })
})
