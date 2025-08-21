import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Download, TrendingUp, Coffee } from "lucide-react"

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold tracking-tight">Relatórios</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Relatório Financeiro</CardTitle>
            <CardDescription>Custos, preços e margens de todos os produtos</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center py-4">
            <TrendingUp className="h-16 w-16 text-primary" />
          </CardContent>
          <CardFooter>
            <Button className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Exportar PDF
            </Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Fichas Técnicas</CardTitle>
            <CardDescription>Detalhes de preparo e insumos de todos os produtos</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center py-4">
            <FileText className="h-16 w-16 text-primary" />
          </CardContent>
          <CardFooter>
            <Button className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Exportar PDF
            </Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Catálogo de Produtos</CardTitle>
            <CardDescription>Lista completa de produtos com preços e descrições</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center py-4">
            <Coffee className="h-16 w-16 text-primary" />
          </CardContent>
          <CardFooter>
            <Button className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Exportar PDF
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
