import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SupplyForm } from "@/components/forms/supply-form"
import * as storage from "@/lib/storage"

// Mock dos módulos necessários
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}))

jest.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}))

jest.mock("@/lib/storage", () => ({
  getSupplyById: jest.fn(),
  saveSupply: jest.fn(),
  updateSupply: jest.fn(),
  calculateUsageUnitCost: jest.fn((price, factor) => price / factor),
}))

describe("SupplyForm Component", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test("renders form with empty fields for new supply", () => {
    render(<SupplyForm />)

    // Verificar se os campos estão presentes
    expect(screen.getByLabelText(/nome/i)).toBeInTheDocument()
    expect(screen.getByText(/categoria/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/fornecedor/i)).toBeInTheDocument()
    expect(screen.getByText(/unidade de compra/i)).toBeInTheDocument()
    expect(screen.getByText(/unidade de uso/i)).toBeInTheDocument()

    // Verificar botões
    expect(screen.getByRole("button", { name: /cancelar/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /criar insumo/i })).toBeInTheDocument()
  })

  test("loads existing supply data when id is provided", async () => {
    // Mock do getSupplyById para retornar um insumo existente
    const mockSupply = {
      id: "s1",
      name: "Café",
      purchaseUnit: "kg",
      usageUnit: "g",
      conversionFactor: 1000,
      purchasePrice: 120.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.12,
      supplier: "Fornecedor Teste",
      category: "Café",
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
    }

    jest.mocked(storage.getSupplyById).mockReturnValue(mockSupply)

    render(<SupplyForm id="s1" />)

    // Esperar que os dados sejam carregados
    await waitFor(() => {
      expect(screen.getByDisplayValue("Café")).toBeInTheDocument()
    })

    // Verificar se os campos estão preenchidos com os dados corretos
    expect(screen.getByDisplayValue("Café")).toBeInTheDocument()
    expect(screen.getByDisplayValue("Fornecedor Teste")).toBeInTheDocument()

    // Verificar botões
    expect(screen.getByRole("button", { name: /cancelar/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /atualizar insumo/i })).toBeInTheDocument()
  })

  test("calculates usage unit cost when price and conversion factor change", async () => {
    render(<SupplyForm />)

    // Preencher campos relevantes
    const priceInput = screen.getByLabelText(/preço de compra/i)
    const factorInput = screen.getByLabelText(/fator de conversão/i)

    // Simular mudanças nos campos
    await userEvent.clear(priceInput)
    await userEvent.type(priceInput, "100")

    await userEvent.clear(factorInput)
    await userEvent.type(factorInput, "1000")

    // Verificar se o cálculo é exibido
    await waitFor(() => {
      expect(screen.getByText(/R\$ 0\.100000 por/i)).toBeInTheDocument()
    })
  })

  test("submits form with correct data for new supply", async () => {
    // Mock do saveSupply para retornar um insumo salvo
    jest.mocked(storage.saveSupply).mockReturnValue({
      id: "new-id",
      name: "Novo Insumo",
      purchaseUnit: "kg",
      usageUnit: "g",
      conversionFactor: 1000,
      purchasePrice: 50.0,
      purchaseQuantity: 1,
      usageUnitCost: 0.05,
      supplier: "",
      category: "Outros",
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
    })

    render(<SupplyForm />)

    // Preencher o formulário
    await userEvent.type(screen.getByLabelText(/nome/i), "Novo Insumo")

    // Selecionar categoria
    const categorySelect = screen.getByText(/selecione uma categoria/i)
    fireEvent.click(categorySelect)
    fireEvent.click(screen.getByText("Outros"))

    // Selecionar unidade de compra
    const purchaseUnitSelect = screen.getAllByText(/selecione uma unidade/i)[0]
    fireEvent.click(purchaseUnitSelect)
    fireEvent.click(screen.getByText("kg"))

    // Selecionar unidade de uso
    const usageUnitSelect = screen.getAllByText(/selecione uma unidade/i)[1]
    fireEvent.click(usageUnitSelect)
    fireEvent.click(screen.getByText("g"))

    // Preencher outros campos
    await userEvent.type(screen.getByLabelText(/fator de conversão/i), "1000")
    await userEvent.type(screen.getByLabelText(/quantidade de compra/i), "1")
    await userEvent.type(screen.getByLabelText(/preço de compra/i), "50")

    // Enviar o formulário
    fireEvent.click(screen.getByRole("button", { name: /criar insumo/i }))

    // Verificar se saveSupply foi chamado com os dados corretos
    await waitFor(() => {
      expect(storage.saveSupply).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Novo Insumo",
          category: "Outros",
          purchaseUnit: "kg",
          usageUnit: "g",
          conversionFactor: 1000,
          purchasePrice: 50,
          purchaseQuantity: 1,
        }),
      )
    })
  })
})
