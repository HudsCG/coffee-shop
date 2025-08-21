import { FixedCostForm } from "@/components/forms/fixed-cost-form"

interface FixedCostPageProps {
  params: {
    id: string
  }
}

export default function FixedCostPage({ params }: FixedCostPageProps) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold tracking-tight">Editar Custo Fixo</h1>
      <FixedCostForm id={params.id} />
    </div>
  )
}
