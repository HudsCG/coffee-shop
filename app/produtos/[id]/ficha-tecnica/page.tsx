"use client"

import { useEffect, useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { getProductById, getSupplyById } from "@/lib/storage"
import type { Product, Supply } from "@/lib/types"
import { useRouter } from "next/navigation"
import { Download, ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface TechnicalSheetPageProps {
  params: {
    id: string
  }
}

export default function TechnicalSheetPage({ params }: TechnicalSheetPageProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [product, setProduct] = useState<Product | null>(null)
  const [supplies, setSupplies] = useState<Array<Supply & { quantity: number }>>([])
  const [isLoading, setIsLoading] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const productData = getProductById(params.id)

    if (productData) {
      setProduct(productData)

      // Buscar detalhes de cada insumo
      const productSupplies = productData.supplies
        .map((ps) => {
          const supplyData = getSupplyById(ps.supplyId)
          if (supplyData) {
            return {
              ...supplyData,
              quantity: ps.quantity,
            }
          }
          return null
        })
        .filter(Boolean) as Array<Supply & { quantity: number }>

      setSupplies(productSupplies)
    } else {
      router.push("/produtos")
    }
  }, [params.id, router])

  const handleExportPDF = async () => {
    setIsLoading(true)

    try {
      // Importar as bibliotecas necessárias dinamicamente
      const [jsPDFModule, html2canvasModule] = await Promise.all([import("jspdf"), import("html2canvas")])

      const jsPDF = jsPDFModule.default
      const html2canvas = html2canvasModule.default

      // Criar um novo documento PDF
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      })

      // Obter o elemento a ser convertido em PDF
      const element = printRef.current
      if (!element) {
        throw new Error("Elemento não encontrado")
      }

      // Converter o elemento HTML em canvas
      const canvas = await html2canvas(element, {
        scale: 2, // Aumentar a escala para melhorar a qualidade
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      })

      // Obter as dimensões do PDF
      const imgData = canvas.toDataURL("image/png")
      const imgWidth = 210 // A4 width in mm (210mm)
      const pageHeight = 297 // A4 height in mm (297mm)
      const imgHeight = (canvas.height * imgWidth) / canvas.width

      let heightLeft = imgHeight
      let position = 0

      // Adicionar a primeira página
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      // Adicionar páginas adicionais se necessário
      while (heightLeft > 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      // Salvar o PDF
      pdf.save(`ficha-tecnica-${product?.name || "produto"}.pdf`)

      toast({
        title: "PDF exportado com sucesso",
        description: `A ficha técnica de ${product?.name} foi exportada como PDF.`,
      })
    } catch (error) {
      console.error("Erro ao exportar PDF:", error)
      toast({
        title: "Erro ao exportar PDF",
        description: "Não foi possível gerar o PDF. Tente novamente mais tarde.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!product) {
    return <div>Carregando...</div>
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto print:mx-0">
      <div className="flex items-center justify-between print:hidden">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <Button onClick={handleExportPDF} disabled={isLoading}>
          <Download className="mr-2 h-4 w-4" />
          {isLoading ? "Exportando..." : "Exportar PDF"}
        </Button>
      </div>

      <Card className="border-2" ref={printRef}>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Ficha Técnica</CardTitle>
          <CardDescription>Café Management</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-bold">{product.name}</h2>
            <p className="text-muted-foreground">Volume: {product.volume}</p>
            <p className="text-muted-foreground">Categoria: {product.category}</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Informações Financeiras</h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Custo Estimado</p>
                <p className="font-medium">R$ {product.estimatedCost.toFixed(2)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Preço Sugerido</p>
                <p className="font-medium">R$ {product.suggestedPrice.toFixed(2)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Margem (%)</p>
                <p className="font-medium">{product.margin.toFixed(2)}%</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Margem de Contribuição</p>
                <p className="font-medium">R$ {product.contributionMargin.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-2">Insumos</h3>
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Insumo</th>
                  <th className="text-right py-2">Quantidade</th>
                  <th className="text-right py-2">Custo</th>
                </tr>
              </thead>
              <tbody>
                {supplies.map((supply) => (
                  <tr key={supply.id} className="border-b">
                    <td className="py-2">{supply.name}</td>
                    <td className="text-right py-2">
                      {supply.quantity} {supply.usageUnit}
                    </td>
                    <td className="text-right py-2">R$ {(supply.usageUnitCost * supply.quantity).toFixed(2)}</td>
                  </tr>
                ))}
                <tr className="font-semibold">
                  <td className="py-2">Total</td>
                  <td className="py-2"></td>
                  <td className="text-right py-2">R$ {product.estimatedCost.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-2">Modo de Preparo</h3>
            <div className="whitespace-pre-line p-4 bg-muted rounded-md">{product.preparation}</div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-between text-sm text-muted-foreground">
          <div>Criado em: {new Date(product.createdAt).toLocaleDateString("pt-BR")}</div>
          <div>Atualizado em: {new Date(product.updatedAt).toLocaleDateString("pt-BR")}</div>
        </CardFooter>
      </Card>
    </div>
  )
}
