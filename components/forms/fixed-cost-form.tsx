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
import { Textarea } from "@/components/ui/textarea"
import { getFixedCostById, saveFixedCost, updateFixedCost } from "@/lib/storage"
import type { FixedCost } from "@/lib/types"
import { FIXED_COST_CATEGORIES } from "@/lib/types"

// Esquema de validação
const formSchema = z.object({
  name: z.string().min(2, {
    message: "O nome deve ter pelo menos 2 caracteres.",
  }),
  amount: z.coerce.number().positive({
    message: "O valor deve ser um número positivo.",
  }),
  category: z.string().min(1, {
    message: "A categoria é obrigatória.",
  }),
  description: z.string().optional(),
})

interface FixedCostFormProps {
  id?: string
  readOnly?: boolean
}

export function FixedCostForm({ id, readOnly = false }: FixedCostFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [fixedCost, setFixedCost] = useState<FixedCost | null>(null)

  // Inicializar o formulário
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      amount: 0.01, // Valor mínimo positivo para evitar validação inicial
      category: FIXED_COST_CATEGORIES[0], // Definir uma categoria padrão
      description: "",
    },
  })

  // Carregar dados se for edição ou visualização
  useEffect(() => {
    if (id) {
      setIsLoading(true)
      const existingCost = getFixedCostById(id)

      if (existingCost) {
        setFixedCost(existingCost)
        form.reset({
          name: existingCost.name,
          amount: existingCost.amount,
          category: existingCost.category,
          description: existingCost.description || "",
        })
      } else {
        toast({
          title: "Erro",
          description: "Custo fixo não encontrado.",
          variant: "destructive",
        })
        // Só redirecionar se realmente não encontrar o custo fixo
        if (id) {
          router.push("/custos-fixos")
        }
      }

      setIsLoading(false)
    }
  }, [id, form, router, toast])

  // Função para lidar com o envio do formulário
  function onSubmit(values: z.infer<typeof formSchema>) {
    if (readOnly) return

    setIsLoading(true)

    try {
      if (id) {
        // Atualizar custo fixo existente
        const updatedCost = updateFixedCost(id, values)

        if (updatedCost) {
          toast({
            title: "Custo fixo atualizado",
            description: `O custo ${values.name} foi atualizado com sucesso.`,
          })

          router.push("/custos-fixos")
        } else {
          throw new Error("Falha ao atualizar custo fixo")
        }
      } else {
        // Criar novo custo fixo
        const newCost = saveFixedCost(values)

        if (newCost) {
          toast({
            title: "Custo fixo criado",
            description: `O custo ${newCost.name} foi criado com sucesso.`,
          })

          router.push("/custos-fixos")
        } else {
          throw new Error("Falha ao criar custo fixo")
        }
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: `Ocorreu um erro ao ${id ? "atualizar" : "criar"} o custo fixo.`,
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
                  <Input placeholder="Nome do custo fixo" {...field} disabled={isLoading || readOnly} />
                </FormControl>
                <FormDescription>Nome do custo fixo mensal.</FormDescription>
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
                    {FIXED_COST_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Categoria do custo fixo para organização.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor Mensal (R$)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="0.00" {...field} disabled={isLoading || readOnly} />
                </FormControl>
                <FormDescription>Valor mensal deste custo fixo.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="md:col-span-2">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição (opcional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descrição detalhada do custo fixo"
                      className="min-h-[100px]"
                      {...field}
                      disabled={isLoading || readOnly}
                    />
                  </FormControl>
                  <FormDescription>Informações adicionais sobre este custo fixo.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {fixedCost && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium">Data de Criação</h3>
              <p className="text-sm text-muted-foreground">{new Date(fixedCost.createdAt).toLocaleString("pt-BR")}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium">Última Atualização</h3>
              <p className="text-sm text-muted-foreground">{new Date(fixedCost.updatedAt).toLocaleString("pt-BR")}</p>
            </div>
          </div>
        )}

        <div className="flex gap-4 justify-end">
          <Button type="button" variant="outline" onClick={() => router.push("/custos-fixos")}>
            {readOnly ? "Voltar" : "Cancelar"}
          </Button>
          {!readOnly && (
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Salvando..." : id ? "Atualizar Custo Fixo" : "Criar Custo Fixo"}
            </Button>
          )}
        </div>
      </form>
    </Form>
  )
}
