import { FixedCostForm } from "@/components/forms/fixed-cost-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function NewFixedCostPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center mb-4">
        <Link href="/custos-fixos">
          <Button variant="outline" className="mr-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Novo Custo Fixo</h1>
      </div>
      <FixedCostForm />
    </div>
  )
}
