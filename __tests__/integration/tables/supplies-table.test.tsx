import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SuppliesTable } from "@/components/tables/supplies-table"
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
  getSupplies: jest.fn(),
  deleteSupply: jest.fn(),
}))

describe("SuppliesTable Component", () => {
  beforeEach(() => {
    jest.clearAllMocks()

    // Mock do getSupplies para retornar dados de teste
    jest.mocked(storage.getSupplies).mockReturnValue([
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
      {
        id: "s2",
        name: "Leite",
        purchaseUnit: "L",
        usageUnit: "ml",
        conversionFactor: 1000,
        purchasePrice: 6.0,
        purchaseQuantity: 1,
        usageUnitCost: 0.006,
        supplier: "Laticínios ABC",
        category: "Laticínios",
        createdAt: "2023-01-01T00:00:00.000Z",
        updatedAt: "2023-01-01T00:00:00.000Z",
      },
    ])
  })

  test("renders supplies table with data", async () => {
    render(<SuppliesTable />)

    // Verificar se a tabela é renderizada
    expect(screen.getByRole("table")).toBeInTheDocument()

    // Verificar se os dados são exibidos
    expect(screen.getByText("Café")).toBeInTheDocument()
    expect(screen.getByText("Leite")).toBeInTheDocument()
    expect(screen.getByText("Laticínios ABC")).toBeInTheDocument()
    expect(screen.getAllByText("g")[0]).toBeInTheDocument()
    expect(screen.getAllByText("ml")[0]).toBeInTheDocument()
  })

  test("filters supplies by name", async () => {
    render(<SuppliesTable />)

    // Encontrar o campo de filtro
    const filterInput = screen.getByPlaceholderText("Filtrar insumos...")

    // Digitar no campo de filtro
    await userEvent.type(filterInput, "Café")

    // Verificar se o filtro funciona
    expect(screen.getByText("Café")).toBeInTheDocument()
    expect(screen.queryByText("Leite")).not.toBeInTheDocument()

    // Limpar o filtro
    await userEvent.clear(filterInput)

    // Verificar se todos os itens são exibidos novamente
    expect(screen.getByText("Café")).toBeInTheDocument()
    expect(screen.getByText("Leite")).toBeInTheDocument()
  })

  test("opens delete confirmation dialog when delete button is clicked", async () => {
    render(<SuppliesTable />)

    // Abrir o menu de ações do primeiro item
    const menuButtons = screen.getAllByRole("button", { name: /abrir menu/i })
    await userEvent.click(menuButtons[0])

    // Clicar no botão de excluir
    const deleteButton = screen.getByRole("menuitem", { name: /excluir/i })
    await userEvent.click(deleteButton)

    // Verificar se o diálogo de confirmação é exibido
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText(/confirmar exclusão/i)).toBeInTheDocument()
    expect(screen.getByText(/tem certeza que deseja excluir o insumo/i)).toBeInTheDocument()
  })

  test("deletes supply when confirmed in dialog", async () => {
    // Mock do deleteSupply para retornar sucesso
    jest.mocked(storage.deleteSupply).mockReturnValue(true)

    render(<SuppliesTable />)

    // Abrir o menu de ações do primeiro item
    const menuButtons = screen.getAllByRole("button", { name: /abrir menu/i })
    await userEvent.click(menuButtons[0])

    // Clicar no botão de excluir
    const deleteButton = screen.getByRole("menuitem", { name: /excluir/i })
    await userEvent.click(deleteButton)

    // Confirmar a exclusão
    const confirmButton = screen.getByRole("button", { name: /excluir/i })
    await userEvent.click(confirmButton)

    // Verificar se deleteSupply foi chamado com o ID correto
    expect(storage.deleteSupply).toHaveBeenCalledWith("s1")

    // Verificar se getSupplies é chamado novamente para atualizar a lista
    expect(storage.getSupplies).toHaveBeenCalledTimes(2)
  })

  test("paginates data correctly", async () => {
    // Criar uma lista maior de insumos para testar a paginação
    const manySupplies = Array(20)
      .fill(null)
      .map((_, index) => ({
        id: `s${index + 1}`,
        name: `Insumo ${index + 1}`,
        purchaseUnit: "kg",
        usageUnit: "g",
        conversionFactor: 1000,
        purchasePrice: 10.0,
        purchaseQuantity: 1,
        usageUnitCost: 0.01,
        supplier: "",
        category: "Outros",
        createdAt: "2023-01-01T00:00:00.000Z",
        updatedAt: "2023-01-01T00:00:00.000Z",
      }))

    jest.mocked(storage.getSupplies).mockReturnValue(manySupplies)

    render(<SuppliesTable />)

    // Verificar se apenas os primeiros 10 itens são exibidos (padrão da paginação)
    expect(screen.getByText("Insumo 1")).toBeInTheDocument()
    expect(screen.getByText("Insumo 10")).toBeInTheDocument()
    expect(screen.queryByText("Insumo 11")).not.toBeInTheDocument()

    // Clicar no botão de próxima página
    const nextButton = screen.getByRole("button", { name: /próximo/i })
    await userEvent.click(nextButton)

    // Verificar se os próximos itens são exibidos
    expect(screen.queryByText("Insumo 1")).not.toBeInTheDocument()
    expect(screen.getByText("Insumo 11")).toBeInTheDocument()
    expect(screen.getByText("Insumo 20")).toBeInTheDocument()

    // Clicar no botão de página anterior
    const prevButton = screen.getByRole("button", { name: /anterior/i })
    await userEvent.click(prevButton)

    // Verificar se voltou para a primeira página
    expect(screen.getByText("Insumo 1")).toBeInTheDocument()
    expect(screen.queryByText("Insumo 11")).not.toBeInTheDocument()
  })
})
