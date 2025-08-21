import { ProductFormUpdated } from "@/components/forms/product-form" // Updated import path

interface ProductViewPageProps {
  params: {
    id: string
  }
}

export default function ProductViewPage({ params }: ProductViewPageProps) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold tracking-tight">Visualizar Produto</h1>
      <ProductFormUpdated id={params.id} readOnly={true} />
    </div>
  )
}
