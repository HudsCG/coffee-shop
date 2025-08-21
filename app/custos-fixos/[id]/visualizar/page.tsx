import { FixedCostForm } from "@/components/forms/fixed-cost-form"

interface FixedCostViewPageProps {
  params: {
    id: string
  }
}

export default function FixedCostViewPage({ params }: FixedCostViewPageProps) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold tracking-tight">Visualizar Custo Fixo</h1>
      <FixedCostForm id={params.id} readOnly={true} />
    </div>
  )
}
