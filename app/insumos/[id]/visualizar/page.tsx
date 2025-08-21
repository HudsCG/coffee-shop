import { SupplyForm } from "@/components/forms/supply-form" // Updated import path

interface SupplyViewPageProps {
  params: {
    id: string
  }
}

export default function SupplyViewPage({ params }: SupplyViewPageProps) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold tracking-tight">Visualizar Insumo</h1>
      <SupplyForm id={params.id} readOnly={true} />
    </div>
  )
}
