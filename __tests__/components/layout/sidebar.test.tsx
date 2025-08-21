import { render, screen } from "@testing-library/react"
import { Sidebar } from "@/components/layout/sidebar"
import { useSidebarStore } from "@/lib/store"

// Mock dos hooks necessários
jest.mock("next/navigation", () => ({
  usePathname: () => "/insumos",
  useRouter: () => ({
    push: jest.fn(),
  }),
}))

jest.mock("@/hooks/use-mobile", () => ({
  useMobile: () => false,
}))

jest.mock("@/lib/store", () => ({
  useSidebarStore: jest.fn(),
}))

describe("Sidebar Component", () => {
  beforeEach(() => {
    // Configurar o mock do useSidebarStore
    ;(useSidebarStore as jest.Mock).mockReturnValue({
      isOpen: true,
      close: jest.fn(),
    })
  })

  test("renders sidebar when isOpen is true", () => {
    render(<Sidebar />)

    // Verificar se os links da sidebar estão presentes
    expect(screen.getByText("Dashboard")).toBeInTheDocument()
    expect(screen.getByText("Insumos")).toBeInTheDocument()
    expect(screen.getByText("Produtos")).toBeInTheDocument()
    expect(screen.getByText("Relatórios")).toBeInTheDocument()
  })

  test("does not render sidebar when isOpen is false", () => {
    // Configurar o mock para retornar isOpen: false
    ;(useSidebarStore as jest.Mock).mockReturnValue({
      isOpen: false,
      close: jest.fn(),
    })

    render(<Sidebar />)

    // Verificar que a sidebar não está presente
    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument()
    expect(screen.queryByText("Insumos")).not.toBeInTheDocument()
  })

  test("highlights current page in navigation", () => {
    render(<Sidebar />)

    // Verificar se o link atual tem a classe bg-muted
    const insumosButton = screen.getByText("Insumos").closest("button")
    expect(insumosButton).toHaveClass("bg-muted")

    // Verificar se os outros links não têm a classe bg-muted
    const dashboardButton = screen.getByText("Dashboard").closest("button")
    expect(dashboardButton).not.toHaveClass("bg-muted")
  })
})
