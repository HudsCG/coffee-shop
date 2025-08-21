"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Trash, Plus } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { getProductById, getSupplies, saveProduct, updateProduct, calculateProductCost } from "@/lib/storage"
import type { Product, Supply } from "@/lib/types"
import { PriceMarginCalculator } from "@/components/forms/price-margin-calculator"

// Adicionar as categorias de produtos no início do arquivo, após as importações
// Categorias de produtos
const productCategories = ["Bebidas Quentes", "Bebidas Geladas", "Bebidas LacFree", "Café Coado (3ª onda)"]

// Atualizar o esquema de validação para incluir a categoria
const formSchema = z.object({
  name: z.string().min(2, {
    message: "O nome deve ter pelo menos 2 caracteres.",
  }),
  volume: z.string().min(1, {
    message: "O volume é obrigatório.",
  }),
  preparation: z.string().min(10, {
    message: "O modo de preparo deve ter pelo menos 10 caracteres.",
  }),
  suggestedPrice: z.coerce.number().positive({
    message: "O preço sugerido deve ser um número positivo.",
  }),
  margin: z.coerce.number().min(0).max(100, {
    message: "A margem deve estar entre 0 e 100%.",
  }),
  category: z.string().min(1, {
    message: "A categoria é obrigatória.",
  }),
  supplies: z
    .array(
      z.object({
        supplyId: z.string().min(1, { message: "Selecione um insumo" }),
        quantity: z.coerce.number().positive({ message: "Quantidade deve ser positiva" }),
      }),
    )
    .min(1, { message: "Adicione pelo menos um insumo" }),
})

interface ProductFormProps {
  id?: string
  readOnly?: boolean
}

export function ProductFormUpdated({ id, readOnly = false }: ProductFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [product, setProduct] = useState<Product | null>(null)
  const [supplies, setSupplies] = useState<Supply[]>([])
  const [estimatedCost, setEstimatedCost] = useState(0)

  // Atualizar os valores padrão do formulário para incluir a categoria
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      volume: "",
      preparation: "",
      suggestedPrice: 0,
      margin: 0,
      category: "Bebidas Quentes", // Valor padrão
      supplies: [{ supplyId: "", quantity: 0 }],
    },
  })

  // Configurar o array de campos para insumos
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "supplies",
  })

  // Carregar insumos disponíveis
  useEffect(() => {
    setSupplies(getSupplies())
  }, [])

  // Observar mudanças nos insumos para calcular o custo estimado
  const watchSupplies = form.watch("supplies")

  // Calcular o custo estimado quando os insumos mudarem
  useEffect(() => {
    const cost = calculateProductCost(watchSupplies)
    setEstimatedCost(cost)
  }, [watchSupplies])

  // Carregar dados se for edição ou visualização
  useEffect(() => {
    if (id) {
      setIsLoading(true)
      const existingProduct = getProductById(id)

      if (existingProduct) {
        setProduct(existingProduct)
        form.reset({
          name: existingProduct.name,
          volume: existingProduct.volume,
          preparation: existingProduct.preparation,
          suggestedPrice: existingProduct.suggestedPrice,
          margin: existingProduct.margin,
          supplies: existingProduct.supplies,
          category: existingProduct.category,
        })
        setEstimatedCost(existingProduct.estimatedCost)
      } else {
        toast({
          title: "Erro",
          description: "Produto não encontrado.",
          variant: "destructive",
        })
        router.push("/produtos")
      }

      setIsLoading(false)
    }
  }, [id, form, router, toast])

  // Função para lidar com o envio do formulário
  function onSubmit(values: z.infer<typeof formSchema>) {
    if (readOnly) return

    setIsLoading(true)

    try {
      // Garantir que os valores numéricos sejam números válidos
      const formattedValues = {
        ...values,
        suggestedPrice: Number(values.suggestedPrice),
        margin: Number(values.margin),
      }

      if (id) {
        // Atualizar produto existente
        const updatedProduct = updateProduct(id, formattedValues)

        if (updatedProduct) {
          toast({
            title: "Produto atualizado",
            description: `O produto ${values.name} foi atualizado com sucesso.`,
          })

          // Usar router.push em vez de redirecionamento direto
          router.push("/produtos")
        } else {
          throw new Error("Falha ao atualizar produto")
        }
      } else {
        // Criar novo produto
        const newProduct = saveProduct(formattedValues)

        if (newProduct) {
          toast({
            title: "Produto criado",
            description: `O produto ${newProduct.name} foi criado com sucesso.`,
          })

          // Usar router.push em vez de redirecionamento direto
          router.push("/produtos")
        } else {
          throw new Error("Falha ao criar produto")
        }
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: `Ocorreu um erro ao ${id ? "atualizar" : "criar"} o produto.`,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Manipuladores para o calculador de preço/margem
  const handlePriceChange = (price: number) => {
    // Garantir que o preço seja um número válido
    const validPrice = isNaN(price) ? 0 : price

    // Atualizar o valor no formulário
    form.setValue("suggestedPrice", validPrice, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    })

    // Recalcular a margem se necessário
    if (estimatedCost > 0 && validPrice > 0) {
      const newMargin = ((validPrice - estimatedCost) / validPrice) * 100
      form.setValue("margin", Number(newMargin.toFixed(2)), {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true,
      })
    }
  }

  const handleMarginChange = (margin: number) => {
    form.setValue("margin", margin)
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
                <FormLabel htmlFor="product-name">Nome</FormLabel>
                <FormControl>
                  <Input
                    id="product-name"
                    placeholder="Nome do produto"
                    {...field}
                    disabled={isLoading || readOnly}
                    aria-describedby="product-name-description"
                  />
                </FormControl>
                <FormDescription id="product-name-description">Nome do produto oferecido na cafeteria.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="volume"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Volume</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: 180ml" {...field} disabled={isLoading || readOnly} />
                </FormControl>
                <FormDescription>Volume ou tamanho do produto.</FormDescription>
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
                    {productCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Categoria do produto.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="md:col-span-2">
            <FormField
              control={form.control}
              name="preparation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Modo de Preparo</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descreva o passo a passo do preparo"
                      className="min-h-[120px]"
                      {...field}
                      disabled={isLoading || readOnly}
                    />
                  </FormControl>
                  <FormDescription>Instruções detalhadas para o preparo do produto.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Card className="md:col-span-2">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Insumos</h3>
                  {!readOnly && (
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const cost = calculateProductCost(watchSupplies)
                          setEstimatedCost(cost)
                        }}
                      >
                        Recalcular
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => append({ supplyId: "", quantity: 0 })}
                        aria-label="Adicionar novo insumo ao produto"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Adicionar Insumo
                      </Button>
                    </div>
                  )}
                </div>

                {fields.map((field, index) => (
                  <div key={field.id} className="space-y-4">
                    {index > 0 && <Separator />}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-[2fr_1fr_auto]">
                      <FormField
                        control={form.control}
                        name={`supplies.${index}.supplyId`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Insumo</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              disabled={isLoading || readOnly}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione um insumo" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {supplies.map((supply) => (
                                  <SelectItem key={supply.id} value={supply.id}>
                                    {supply.name} ({supply.usageUnit})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`supplies.${index}.quantity`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quantidade</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.01" {...field} disabled={isLoading || readOnly} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {!readOnly && (
                        <div className="flex items-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => fields.length > 1 && remove(index)}
                            className="mb-2"
                            disabled={fields.length <= 1}
                          >
                            <Trash className="h-4 w-4" />
                            <span className="sr-only">Remover insumo</span>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="md:col-span-2">
            <div className="flex flex-col space-y-1.5 mb-4">
              <h3 className="text-lg font-medium">Custo Estimado</h3>
              <p className="text-2xl font-semibold">R$ {estimatedCost.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">Calculado com base nos insumos selecionados</p>
            </div>

            {/* Componente de cálculo de preço/margem */}
            <div className="hidden">
              <FormField
                control={form.control}
                name="suggestedPrice"
                render={({ field }) => <Input type="hidden" {...field} />}
              />
              <FormField
                control={form.control}
                name="margin"
                render={({ field }) => <Input type="hidden" {...field} />}
              />
            </div>

            <PriceMarginCalculator
              cost={estimatedCost}
              onPriceChange={handlePriceChange}
              onMarginChange={handleMarginChange}
              initialPrice={form.getValues("suggestedPrice")}
              initialMargin={form.getValues("margin")}
              readOnly={readOnly}
            />
          </div>
        </div>

        {product && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium">Data de Criação</h3>
              <p className="text-sm text-muted-foreground">{new Date(product.createdAt).toLocaleString("pt-BR")}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium">Última Atualização</h3>
              <p className="text-sm text-muted-foreground">{new Date(product.updatedAt).toLocaleString("pt-BR")}</p>
            </div>
          </div>
        )}

        <div className="flex gap-4 justify-end">
          <Button type="button" variant="outline" onClick={() => router.push("/produtos")}>
            {readOnly ? "Voltar" : "Cancelar"}
          </Button>
          {!readOnly && (
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Salvando..." : id ? "Atualizar Produto" : "Criar Produto"}
            </Button>
          )}
        </div>
      </form>
    </Form>
  )
}
