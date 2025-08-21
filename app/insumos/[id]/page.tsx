import { SupplyForm } from "@/components/forms/supply-form" // Updated import path

interface SupplyPageProps {
  params: {
    id: string
  }
}

export default function SupplyPage({ params }: SupplyPageProps) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold tracking-tight">Editar Insumo</h1>
      <SupplyForm id={params.id} />
    </div>
  )
}
