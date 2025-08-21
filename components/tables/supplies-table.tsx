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
import { ArrowUpDown, MoreHorizontal, Pencil, Trash, Eye } from "lucide-react"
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
import type { Supply } from "@/lib/types"
import { getSupplies, deleteSupply } from "@/lib/storage"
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
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsiveTableWrapper } from "@/components/tables/responsive-table-wrapper"

export function SuppliesTable() {
  const { toast } = useToast()
  const router = useRouter()
  const isMobile = useMobile()
  const [supplies, setSupplies] = useState<Supply[]>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = useState({})
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [supplyToDelete, setSupplyToDelete] = useState<Supply | null>(null)

  // Memoizar os dados da tabela para evitar recálculos desnecessários
  const memoizedData = useMemo(() => supplies, [supplies])

  const handleViewSupply = (id: string) => {
    router.push(`/insumos/${id}/visualizar`)
  }

  const handleEditSupply = (id: string) => {
    router.push(`/insumos/${id}`)
  }

  // Carregar dados
  useEffect(() => {
    const loadSupplies = () => {
      setSupplies(getSupplies())
    }

    loadSupplies()

    // Adicionar um listener para quando a página ficar visível novamente
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadSupplies()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    // Limpar o listener quando o componente for desmontado
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [])

  // Função para excluir insumo
  const handleDeleteSupply = (supply: Supply) => {
    setSupplyToDelete(supply)
    setDeleteDialogOpen(true)
  }

  // Confirmar exclusão
  const confirmDelete = () => {
    if (!supplyToDelete) return

    const success = deleteSupply(supplyToDelete.id)

    if (success) {
      toast({
        title: "Insumo excluído",
        description: `O insumo ${supplyToDelete.name} foi excluído com sucesso.`,
      })

      // Atualizar a lista
      setSupplies(getSupplies())
    } else {
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir o insumo.",
        variant: "destructive",
      })
    }

    setDeleteDialogOpen(false)
    setSupplyToDelete(null)
  }

  // Colunas para visualização em desktop
  const desktopColumns = useMemo<ColumnDef<Supply>[]>(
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
        accessorKey: "usageUnit",
        header: "Unidade de Uso",
        cell: ({ row }) => <div className="text-center capitalize">{row.getValue("usageUnit")}</div>,
      },
      {
        accessorKey: "purchaseUnit",
        header: "Unidade de Compra",
        cell: ({ row }) => <div className="text-center capitalize">{row.getValue("purchaseUnit")}</div>,
      },
      {
        accessorKey: "usageUnitCost",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Custo por Unidade
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => <div className="text-center font-medium">R$ {row.getValue("usageUnitCost").toFixed(2)}</div>,
      },
      {
        accessorKey: "supplier",
        header: "Fornecedor",
        cell: ({ row }) => <div className="text-center">{row.getValue("supplier") || "Não especificado"}</div>,
      },
      {
        accessorKey: "category",
        header: "Categoria",
        cell: ({ row }) => (
          <div className="text-center">
            <Badge variant="outline">{row.getValue("category")}</Badge>
          </div>
        ),
      },
      {
        id: "actions",
        header: "Ações",
        enableHiding: false,
        cell: ({ row }) => {
          const supply = row.original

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
                      navigator.clipboard.writeText(supply.id)
                      toast({
                        title: "ID copiado",
                        description:
                          "O ID do insumo foi copiado para a área de transferência. Útil para referência em integrações ou suporte técnico.",
                      })
                    }}
                  >
                    Copiar ID
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleViewSupply(supply.id)}>
                    <Eye className="mr-2 h-4 w-4" />
                    Visualizar
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleEditSupply(supply.id)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteSupply(supply)}>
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
  const mobileColumns = useMemo<ColumnDef<Supply>[]>(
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
        accessorKey: "usageUnitCost",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Custo
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => <div className="text-center">R$ {row.getValue("usageUnitCost").toFixed(2)}</div>,
      },
      {
        id: "actions",
        header: "Ações",
        cell: ({ row }) => {
          const supply = row.original

          return (
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="icon" onClick={() => handleViewSupply(supply.id)}>
                <Eye className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleEditSupply(supply.id)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleDeleteSupply(supply)}>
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

  // Renderização para dispositivos móveis usando cards
  if (isMobile && false) {
    // Desativado por enquanto, usando a tabela responsiva
    return (
      <div className="space-y-4">
        <div className="flex items-center py-4">
          <Input
            placeholder="Filtrar insumos..."
            value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
            onChange={(event) => table.getColumn("name")?.setFilterValue(event.target.value)}
            className="w-full"
          />
        </div>

        <div className="grid gap-4">
          {table.getRowModel().rows.length === 0 ? (
            <div className="text-center p-4 border rounded-md">Nenhum resultado encontrado.</div>
          ) : (
            table.getRowModel().rows.map((row) => {
              const supply = row.original
              return (
                <Card key={supply.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex justify-between items-center">
                      <span>{supply.name}</span>
                      <Badge variant="outline">{supply.category}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pb-2 text-sm">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-muted-foreground">Custo por unidade:</p>
                        <p className="font-medium">R$ {supply.usageUnitCost.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Unidade de uso:</p>
                        <p className="capitalize">{supply.usageUnit}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Unidade de compra:</p>
                        <p className="capitalize">{supply.purchaseUnit}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Fornecedor:</p>
                        <p>{supply.supplier || "Não especificado"}</p>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between pt-2">
                    <Button variant="ghost" size="sm" onClick={() => handleViewSupply(supply.id)}>
                      <Eye className="mr-1 h-4 w-4" /> Ver
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleEditSupply(supply.id)}>
                      <Pencil className="mr-1 h-4 w-4" /> Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => handleDeleteSupply(supply)}
                    >
                      <Trash className="mr-1 h-4 w-4" /> Excluir
                    </Button>
                  </CardFooter>
                </Card>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">{table.getFilteredRowModel().rows.length} insumo(s)</div>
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
          <AlertDialogContent className="max-w-[90vw]">
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir o insumo {supplyToDelete?.name}?
                {supplyToDelete && (
                  <p className="mt-2 font-semibold text-destructive">
                    Isso também removerá este insumo de todos os produtos que o utilizam.
                  </p>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-col sm:flex-row gap-2">
              <AlertDialogCancel className="mt-0">Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    )
  }

  // Renderização padrão com tabela responsiva
  return (
    <div className="space-y-4">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filtrar insumos..."
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) => table.getColumn("name")?.setFilterValue(event.target.value)}
          className="max-w-sm"
        />
      </div>

      <ResponsiveTableWrapper>
        <Table aria-label="Tabela de Insumos">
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
          {table.getFilteredRowModel().rows.length} insumo(s) encontrado(s).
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
              Tem certeza que deseja excluir o insumo {supplyToDelete?.name}? Esta ação não pode ser desfeita.
              {supplyToDelete && (
                <p className="mt-2 font-semibold text-destructive">
                  Atenção: Isso também removerá este insumo de todos os produtos que o utilizam.
                </p>
              )}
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
