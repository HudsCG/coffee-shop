import { ProductFormUpdated } from "@/components/forms/product-form" // Updated import path

interface ProductPageProps {
  params: {
    id: string
  }
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold tracking-tight">Editar Produto</h1>
      <ProductFormUpdated id={params.id} />
    </div>
  )
}
