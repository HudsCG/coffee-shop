"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { getSupplyById, saveSupply, updateSupply, calculateUsageUnitCost } from "@/lib/storage"
import type { Supply } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

// Esquema de validação
const formSchema = z.object({
  name: z.string().min(2, {
    message: "O nome deve ter pelo menos 2 caracteres.",
  }),
  purchaseUnit: z.string().min(1, {
    message: "A unidade de compra é obrigatória.",
  }),
  usageUnit: z.string().min(1, {
    message: "A unidade de uso é obrigatória.",
  }),
  conversionFactor: z.coerce.number().positive({
    message: "O fator de conversão deve ser um número positivo.",
  }),
  purchasePrice: z.coerce.number().positive({
    message: "O preço de compra deve ser um número positivo.",
  }),
  purchaseQuantity: z.coerce.number().positive({
    message: "A quantidade de compra deve ser um número positivo.",
  }),
  supplier: z.string().optional(),
  category: z.string().min(1, {
    message: "A categoria é obrigatória.",
  }),
})

// Categorias atualizadas
const categories = [
  "Café",
  "Pós",
  "Chocolates",
  "Caldas",
  "Essências",
  "Doces",
  "Laticínios",
  "Laticínios Vegetais",
  "Bebidas",
  "Descartáveis",
  "Outros",
]

// Unidades de compra
const purchaseUnits = ["kg", "g", "L", "ml", "pacote", "caixa", "frasco", "garrafa", "pote", "unidade"]

// Unidades de uso
const usageUnits = ["kg", "g", "L", "ml", "unidade"]

// Fatores de conversão comuns
const commonConversions: Record<string, Record<string, number>> = {
  kg: { g: 1000 },
  L: { ml: 1000 },
  caixa: { unidade: 100 },
  pacote: { unidade: 50, g: 500 },
  frasco: { ml: 750 },
  garrafa: { ml: 500 },
  pote: { g: 500 },
}

interface SupplyFormProps {
  id?: string
  readOnly?: boolean
}

export function SupplyForm({ id, readOnly = false }: SupplyFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [supply, setSupply] = useState<Supply | null>(null)
  const [calculatedUnitCost, setCalculatedUnitCost] = useState<number | null>(null)

  // Inicializar o formulário
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      purchaseUnit: "",
      usageUnit: "",
      conversionFactor: 1,
      purchasePrice: 0,
      purchaseQuantity: 1,
      supplier: "",
      category: "",
    },
  })

  // Observar mudanças nos campos relevantes para cálculo automático
  const watchPurchaseUnit = form.watch("purchaseUnit")
  const watchUsageUnit = form.watch("usageUnit")
  const watchPurchasePrice = form.watch("purchasePrice")
  const watchConversionFactor = form.watch("conversionFactor")

  // Atualizar o fator de conversão automaticamente quando as unidades mudarem
  useEffect(() => {
    if (watchPurchaseUnit && watchUsageUnit) {
      if (commonConversions[watchPurchaseUnit]?.[watchUsageUnit]) {
        form.setValue("conversionFactor", commonConversions[watchPurchaseUnit][watchUsageUnit])
      }
    }
  }, [watchPurchaseUnit, watchUsageUnit, form])

  // Calcular o custo por unidade de uso em tempo real
  useEffect(() => {
    if (watchPurchasePrice > 0 && watchConversionFactor > 0) {
      const unitCost = calculateUsageUnitCost(watchPurchasePrice, watchConversionFactor)
      setCalculatedUnitCost(unitCost)
    } else {
      setCalculatedUnitCost(null)
    }
  }, [watchPurchasePrice, watchConversionFactor])

  // Verificar se há algum redirecionamento não intencional no formulário
  // Especificamente, vamos verificar o useEffect e a função onSubmit

  // No useEffect que carrega dados, verificar se há algum redirecionamento não intencional
  useEffect(() => {
    if (id) {
      setIsLoading(true)
      const existingSupply = getSupplyById(id)

      if (existingSupply) {
        setSupply(existingSupply)
        form.reset({
          name: existingSupply.name,
          purchaseUnit: existingSupply.purchaseUnit,
          usageUnit: existingSupply.usageUnit,
          conversionFactor: existingSupply.conversionFactor,
          purchasePrice: existingSupply.purchasePrice,
          purchaseQuantity: existingSupply.purchaseQuantity,
          supplier: existingSupply.supplier || "",
          category: existingSupply.category,
        })
        setCalculatedUnitCost(existingSupply.usageUnitCost)
      } else {
        toast({
          title: "Erro",
          description: "Insumo não encontrado.",
          variant: "destructive",
        })
        router.push("/insumos")
      }

      setIsLoading(false)
    }
  }, [id, form, router, toast])

  // Na função onSubmit, verificar se há algum redirecionamento antes de concluir a operação
  function onSubmit(values: z.infer<typeof formSchema>) {
    if (readOnly) return

    setIsLoading(true)

    try {
      if (id) {
        // Atualizar insumo existente
        const updatedSupply = updateSupply(id, values)

        if (updatedSupply) {
          toast({
            title: "Insumo atualizado",
            description: `O insumo ${values.name} foi atualizado com sucesso.`,
          })

          // Usar router.push em vez de window.location.href
          router.push("/insumos")
          return
        } else {
          throw new Error("Falha ao atualizar insumo")
        }
      } else {
        // Criar novo insumo
        const newSupply = saveSupply(values)

        if (newSupply) {
          toast({
            title: "Insumo criado",
            description: `O insumo ${newSupply.name} foi criado com sucesso.`,
          })

          // Navegar para a lista de insumos
          router.push("/insumos")
        } else {
          throw new Error("Falha ao criar insumo")
        }
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: `Ocorreu um erro ao ${id ? "atualizar" : "criar"} o insumo.`,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome</FormLabel>
                <FormControl>
                  <Input placeholder="Nome do insumo" {...field} disabled={isLoading || readOnly} />
                </FormControl>
                <FormDescription>Nome do insumo utilizado nos produtos.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Categoria</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading || readOnly}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Categoria do insumo para organização.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="supplier"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fornecedor (opcional)</FormLabel>
                <FormControl>
                  <Input placeholder="Nome do fornecedor" {...field} disabled={isLoading || readOnly} />
                </FormControl>
                <FormDescription>Fornecedor principal deste insumo.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Card>
          <CardContent className="pt-6">
            <h3 className="text-lg font-medium mb-4">Informações de Compra e Uso</h3>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="purchaseUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unidade de Compra</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading || readOnly}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma unidade" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {purchaseUnits.map((unit) => (
                          <SelectItem key={unit} value={unit}>
                            {unit}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>Como você compra este insumo (kg, caixa, etc).</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="usageUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unidade de Uso</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading || readOnly}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma unidade" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {usageUnits.map((unit) => (
                          <SelectItem key={unit} value={unit}>
                            {unit}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>Como você usa este insumo nas receitas (g, ml, etc).</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="conversionFactor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fator de Conversão</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="1000" {...field} disabled={isLoading || readOnly} />
                    </FormControl>
                    <FormDescription>
                      Quantas unidades de uso em uma unidade de compra (ex: 1000g em 1kg).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="md:col-span-2">
                <Separator className="my-4" />
              </div>

              <FormField
                control={form.control}
                name="purchaseQuantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantidade de Compra</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="1" {...field} disabled={isLoading || readOnly} />
                    </FormControl>
                    <FormDescription>Quantidade que você compra de cada vez (ex: 1 pacote, 5kg).</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="purchasePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preço de Compra (R$)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} disabled={isLoading || readOnly} />
                    </FormControl>
                    <FormDescription>
                      Preço total pago pela quantidade de compra (ex: R$ 120,00 por 1kg).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="md:col-span-2">
                <Separator className="my-4" />
              </div>

              <div className="md:col-span-2">
                <div className="bg-muted p-4 rounded-md">
                  <h4 className="text-md font-medium mb-2">Custo por Unidade de Uso (Calculado)</h4>
                  <p className="text-2xl font-semibold">
                    {calculatedUnitCost !== null
                      ? `R$ ${calculatedUnitCost.toFixed(6)} por ${form.watch("usageUnit") || "unidade"}`
                      : "Preencha os campos acima para calcular"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Este é o valor que será usado para calcular o custo dos produtos.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {supply && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium">Data de Criação</h3>
              <p className="text-sm text-muted-foreground">{new Date(supply.createdAt).toLocaleString("pt-BR")}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium">Última Atualização</h3>
              <p className="text-sm text-muted-foreground">{new Date(supply.updatedAt).toLocaleString("pt-BR")}</p>
            </div>
          </div>
        )}

        <div className="flex gap-4 justify-end">
          <Button type="button" variant="outline" onClick={() => router.push("/insumos")}>
            {readOnly ? "Voltar" : "Cancelar"}
          </Button>
          {!readOnly && (
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Salvando..." : id ? "Atualizar Insumo" : "Criar Insumo"}
            </Button>
          )}
        </div>
      </form>
    </Form>
  )
}
