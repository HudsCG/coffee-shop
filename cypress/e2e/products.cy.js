describe("Products Management", () => {
  beforeEach(() => {
    // Visitar a página inicial
    cy.visit("/")

    // Navegar para a página de produtos
    cy.contains("Produtos").click()
  })

  it("should display products list", () => {
    // Verificar se a tabela de produtos é exibida
    cy.get("table").should("exist")
    cy.contains("Nome").should("exist")
    cy.contains("Volume").should("exist")
    cy.contains("Custo Estimado").should("exist")
    cy.contains("Preço Sugerido").should("exist")
    cy.contains("Margem").should("exist")
  })

  it("should filter products by name", () => {
    // Digitar no campo de filtro
    cy.get('input[placeholder="Filtrar produtos..."]').type("Espresso")

    // Verificar se apenas os produtos com "Espresso" no nome são exibidos
    cy.contains("Espresso").should("exist")
    cy.contains("Cappuccino").should("not.exist")

    // Limpar o filtro
    cy.get('input[placeholder="Filtrar produtos..."]').clear()

    // Verificar se todos os produtos são exibidos novamente
    cy.contains("Espresso").should("exist")
    cy.contains("Cappuccino").should("exist")
  })

  it("should navigate to new product form", () => {
    // Clicar no botão de novo produto
    cy.contains("Novo Produto").click()

    // Verificar se foi redirecionado para a página de novo produto
    cy.url().should("include", "/produtos/novo")
    cy.contains("Novo Produto").should("exist")

    // Verificar se o formulário está presente
    cy.get("form").should("exist")
    cy.get('input[id="product-name"]').should("exist")
  })

  it("should view product technical sheet", () => {
    // Abrir o menu de ações do primeiro produto
    cy.get('button[aria-label="Abrir menu"]').first().click()

    // Clicar na opção de ficha técnica
    cy.contains("Ficha Técnica").click()

    // Verificar se foi redirecionado para a página de ficha técnica
    cy.url().should("include", "/produtos/").and("include", "/ficha-tecnica")

    // Verificar se a ficha técnica é exibida
    cy.contains("Ficha Técnica").should("exist")
    cy.contains("Informações Financeiras").should("exist")
    cy.contains("Insumos").should("exist")
    cy.contains("Modo de Preparo").should("exist")
  })

  it("should create a new product", () => {
    // Navegar para o formulário de novo produto
    cy.contains("Novo Produto").click()

    // Preencher o formulário
    cy.get('input[id="product-name"]').type("Café Gelado")
    cy.get('input[placeholder="Ex: 180ml"]').type("300ml")

    // Preencher o modo de preparo
    cy.get("textarea").type("1. Preparar café espresso\n2. Adicionar gelo\n3. Adicionar água gelada")

    // Selecionar insumo
    cy.contains("Selecione um insumo").click()
    cy.contains("Café").click()

    // Preencher quantidade
    cy.get('input[type="number"]').eq(0).clear().type("15")

    // Adicionar mais um insumo
    cy.contains("Adicionar Insumo").click()

    // Selecionar segundo insumo
    cy.contains("Selecione um insumo").eq(1).click()
    cy.contains("Água").click()

    // Preencher quantidade do segundo insumo
    cy.get('input[type="number"]').eq(1).clear().type("200")

    // Definir preço sugerido
    cy.get('input[id="price"]').clear().type("8.50")

    // Enviar o formulário
    cy.contains("Criar Produto").click()

    // Verificar se foi redirecionado para a lista de produtos
    cy.url().should("include", "/produtos")

    // Verificar se o novo produto aparece na lista
    cy.contains("Café Gelado").should("exist")
  })
})
