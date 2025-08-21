describe("Supplies Management", () => {
  beforeEach(() => {
    // Visitar a página inicial
    cy.visit("/")

    // Navegar para a página de insumos
    cy.contains("Insumos").click()
  })

  it("should display supplies list", () => {
    // Verificar se a tabela de insumos é exibida
    cy.get("table").should("exist")
    cy.contains("Nome").should("exist")
    cy.contains("Unidade de Uso").should("exist")
    cy.contains("Custo por Unidade de Uso").should("exist")
  })

  it("should filter supplies by name", () => {
    // Digitar no campo de filtro
    cy.get('input[placeholder="Filtrar insumos..."]').type("Café")

    // Verificar se apenas os insumos com "Café" no nome são exibidos
    cy.contains("Café").should("exist")
    cy.contains("Leite").should("not.exist")

    // Limpar o filtro
    cy.get('input[placeholder="Filtrar insumos..."]').clear()

    // Verificar se todos os insumos são exibidos novamente
    cy.contains("Café").should("exist")
    cy.contains("Leite").should("exist")
  })

  it("should navigate to new supply form", () => {
    // Clicar no botão de novo insumo
    cy.contains("Novo Insumo").click()

    // Verificar se foi redirecionado para a página de novo insumo
    cy.url().should("include", "/insumos/novo")
    cy.contains("Novo Insumo").should("exist")

    // Verificar se o formulário está presente
    cy.get("form").should("exist")
    cy.get('input[placeholder="Nome do insumo"]').should("exist")
  })

  it("should create a new supply", () => {
    // Navegar para o formulário de novo insumo
    cy.contains("Novo Insumo").click()

    // Preencher o formulário
    cy.get('input[placeholder="Nome do insumo"]').type("Açúcar Refinado")

    // Selecionar categoria
    cy.contains("Selecione uma categoria").click()
    cy.contains("Outros").click()

    // Selecionar unidade de compra
    cy.contains("Selecione uma unidade").first().click()
    cy.contains("kg").click()

    // Selecionar unidade de uso
    cy.contains("Selecione uma unidade").first().click()
    cy.contains("g").click()

    // Preencher outros campos
    cy.get('input[name="conversionFactor"]').clear().type("1000")
    cy.get('input[name="purchaseQuantity"]').clear().type("1")
    cy.get('input[name="purchasePrice"]').clear().type("4.50")

    // Enviar o formulário
    cy.contains("Criar Insumo").click()

    // Verificar se foi redirecionado para a lista de insumos
    cy.url().should("include", "/insumos")

    // Verificar se o novo insumo aparece na lista
    cy.contains("Açúcar Refinado").should("exist")
  })

  it("should edit an existing supply", () => {
    // Abrir o menu de ações do primeiro insumo
    cy.get('button[aria-label="Abrir menu"]').first().click()

    // Clicar na opção de editar
    cy.contains("Editar").click()

    // Verificar se foi redirecionado para a página de edição
    cy.url().should("include", "/insumos/")
    cy.contains("Editar Insumo").should("exist")

    // Modificar o nome do insumo
    cy.get('input[placeholder="Nome do insumo"]').clear().type("Café Premium")

    // Salvar as alterações
    cy.contains("Atualizar Insumo").click()

    // Verificar se foi redirecionado para a lista de insumos
    cy.url().should("include", "/insumos")

    // Verificar se o insumo foi atualizado
    cy.contains("Café Premium").should("exist")
  })

  it("should delete a supply", () => {
    // Abrir o menu de ações do primeiro insumo
    cy.get('button[aria-label="Abrir menu"]').first().click()

    // Clicar na opção de excluir
    cy.contains("Excluir").click()

    // Confirmar a exclusão
    cy.contains("Tem certeza").should("exist")
    cy.contains("button", "Excluir").click()

    // Verificar se o insumo foi removido
    cy.contains("Insumo excluído").should("exist")
  })
})
