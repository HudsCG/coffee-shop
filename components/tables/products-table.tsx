"use client"

import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useState, useEffect, useMemo } from "react"
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, Pencil, Trash, FileText, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import type { Product } from "@/lib/types"
import { getProducts, deleteProduct } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useRouter } from "next/navigation"
import { useMobile } from "@/hooks/use-mobile"
import { ResponsiveTableWrapper } from "@/components/tables/responsive-table-wrapper"

interface ProductsTableProps {
  categoryFilter?: string | null
}

export function ProductsTable({ categoryFilter }: ProductsTableProps) {
  const { toast } = useToast()
  const router = useRouter()
  const isMobile = useMobile()
  const [products, setProducts] = useState<Product[]>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = useState({})
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)

  // Memoizar os dados da tabela para evitar recálculos desnecessários
  const memoizedData = useMemo(() => products, [products])

  const handleViewProduct = (id: string) => {
    router.push(`/produtos/${id}/visualizar`)
  }

  const handleEditProduct = (id: string) => {
    router.push(`/produtos/${id}`)
  }

  const handleViewTechnicalSheet = (id: string) => {
    router.push(`/produtos/${id}/ficha-tecnica`)
  }

  // Carregar dados
  useEffect(() => {
    const allProducts = getProducts()

    // Filtrar produtos por categoria se um filtro estiver selecionado
    if (categoryFilter) {
      setProducts(allProducts.filter((product) => product.category === categoryFilter))
    } else {
      setProducts(allProducts)
    }
  }, [categoryFilter])

  // Função para excluir produto
  const handleDeleteProduct = (product: Product) => {
    setProductToDelete(product)
    setDeleteDialogOpen(true)
  }

  // Confirmar exclusão
  const confirmDelete = () => {
    if (!productToDelete) return

    const success = deleteProduct(productToDelete.id)

    if (success) {
      toast({
        title: "Produto excluído",
        description: `O produto ${productToDelete.name} foi excluído com sucesso.`,
      })

      // Atualizar a lista
      setProducts(getProducts())
    } else {
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir o produto.",
        variant: "destructive",
      })
    }

    setDeleteDialogOpen(false)
    setProductToDelete(null)
  }

  // Colunas para visualização em desktop
  const desktopColumns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Nome
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => <div className="text-center">{row.getValue("name")}</div>,
      },
      {
        accessorKey: "category",
        header: "Categoria",
        cell: ({ row }) => {
          const category = row.getValue("category") as string

          // Definir cores diferentes para cada categoria
          let variant: "default" | "outline" | "secondary" | "destructive" = "default"
          let className = ""

          switch (category) {
            case "Bebidas Quentes":
              variant = "destructive"
              className = "bg-orange-500 hover:bg-orange-600"
              break
            case "Bebidas Geladas":
              variant = "default"
              className = "bg-blue-500 hover:bg-blue-600"
              break
            case "Bebidas LacFree":
              variant = "default"
              className = "bg-green-500 hover:bg-green-600"
              break
            case "Café Coado (3ª onda)":
              variant = "default"
              className = "bg-amber-700 hover:bg-amber-800"
              break
          }

          return (
            <div className="text-center">
              <Badge variant={variant} className={className}>
                {category}
              </Badge>
            </div>
          )
        },
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id))
        },
      },
      {
        accessorKey: "volume",
        header: "Volume",
        cell: ({ row }) => <div className="text-center capitalize">{row.getValue("volume")}</div>,
      },
      {
        accessorKey: "estimatedCost",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Custo Estimado
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => <div className="text-center font-medium">R$ {row.getValue("estimatedCost").toFixed(2)}</div>,
      },
      {
        accessorKey: "suggestedPrice",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Preço Sugerido
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => (
          <div className="text-center font-medium">R$ {row.getValue("suggestedPrice").toFixed(2)}</div>
        ),
      },
      {
        accessorKey: "margin",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Margem (%)
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => <div className="text-center font-medium">{row.getValue("margin").toFixed(2)}%</div>,
      },
      {
        accessorKey: "contributionMargin",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Margem de Contribuição
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => (
          <div className="text-center font-medium">R$ {row.getValue("contributionMargin").toFixed(2)}</div>
        ),
      },
      {
        id: "actions",
        header: "Ações",
        enableHiding: false,
        cell: ({ row }) => {
          const product = row.original

          return (
            <div className="text-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Abrir menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Ações</DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={() => {
                      navigator.clipboard.writeText(product.id)
                      toast({
                        title: "ID copiado",
                        description:
                          "O ID do produto foi copiado para a área de transferência. Útil para referência em integrações ou suporte técnico.",
                      })
                    }}
                  >
                    Copiar ID
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleViewProduct(product.id)}>
                    <Eye className="mr-2 h-4 w-4" />
                    Visualizar
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleEditProduct(product.id)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleViewTechnicalSheet(product.id)}>
                    <FileText className="mr-2 h-4 w-4" />
                    Ficha Técnica
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteProduct(product)}>
                    <Trash className="mr-2 h-4 w-4" />
                    Excluir
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ],
    [],
  )

  // Colunas otimizadas para visualização em dispositivos móveis
  const mobileColumns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Nome
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
      },
      {
        accessorKey: "category",
        header: "Categoria",
        cell: ({ row }) => {
          const category = row.getValue("category") as string
          let variant: "default" | "outline" | "secondary" | "destructive" = "default"
          let className = ""

          switch (category) {
            case "Bebidas Quentes":
              variant = "destructive"
              className = "bg-orange-500 hover:bg-orange-600"
              break
            case "Bebidas Geladas":
              variant = "default"
              className = "bg-blue-500 hover:bg-blue-600"
              break
            case "Bebidas LacFree":
              variant = "default"
              className = "bg-green-500 hover:bg-green-600"
              break
            case "Café Coado (3ª onda)":
              variant = "default"
              className = "bg-amber-700 hover:bg-amber-800"
              break
          }

          return (
            <div className="text-center">
              <Badge variant={variant} className={className}>
                {category}
              </Badge>
            </div>
          )
        },
      },
      {
        accessorKey: "suggestedPrice",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Preço
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => <div className="text-center">R$ {row.getValue("suggestedPrice").toFixed(2)}</div>,
      },
      {
        id: "actions",
        header: "Ações",
        cell: ({ row }) => {
          const product = row.original

          return (
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="icon" onClick={() => handleViewProduct(product.id)}>
                <Eye className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleEditProduct(product.id)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleDeleteProduct(product)}>
                <Trash className="h-4 w-4" />
              </Button>
            </div>
          )
        },
      },
    ],
    [],
  )

  // Escolher colunas com base no tamanho da tela
  const columns = isMobile ? mobileColumns : desktopColumns

  const table = useReactTable({
    data: memoizedData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      rowSelection,
    },
    // Configurar paginação para mostrar menos itens em dispositivos móveis
    initialState: {
      pagination: {
        pageSize: isMobile ? 5 : 10,
      },
    },
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filtrar produtos..."
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) => table.getColumn("name")?.setFilterValue(event.target.value)}
          className="max-w-sm"
        />
      </div>

      <ResponsiveTableWrapper>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id} className="text-center">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  Nenhum resultado encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </ResponsiveTableWrapper>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="text-sm text-muted-foreground">
          {table.getFilteredRowModel().rows.length} produto(s) encontrado(s).
        </div>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Anterior
          </Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Próximo
          </Button>
        </div>
      </div>

      {/* Diálogo de confirmação de exclusão */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className={isMobile ? "max-w-[90vw]" : undefined}>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o produto {productToDelete?.name}? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className={isMobile ? "flex-col sm:flex-row gap-2" : undefined}>
            <AlertDialogCancel className={isMobile ? "mt-0" : undefined}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
