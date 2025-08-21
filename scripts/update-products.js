// Este script atualiza os produtos existentes para adicionar a categoria "Bebidas Quentes"
// Você pode executá-lo no console do navegador

function updateExistingProducts() {
  // Obter produtos do localStorage
  const PRODUCTS_KEY = "cafe-management-products"
  const productsJson = localStorage.getItem(PRODUCTS_KEY)

  if (!productsJson) {
    console.log("Nenhum produto encontrado no localStorage")
    return
  }

  try {
    const products = JSON.parse(productsJson)

    // Verificar se já têm categoria
    const needsUpdate = products.some((product) => !product.category)

    if (!needsUpdate) {
      console.log("Todos os produtos já possuem categoria")
      return
    }

    // Atualizar produtos sem categoria
    const updatedProducts = products.map((product) => ({
      ...product,
      category: product.category || "Bebidas Quentes",
    }))

    // Salvar produtos atualizados
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updatedProducts))
    console.log(`${updatedProducts.length} produtos atualizados com sucesso!`)

    return updatedProducts
  } catch (error) {
    console.error("Erro ao atualizar produtos:", error)
  }
}

// Executar a função
const updatedProducts = updateExistingProducts()
console.log(updatedProducts)
