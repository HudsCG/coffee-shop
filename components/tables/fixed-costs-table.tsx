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
import type { FixedCost } from "@/lib/types"
import { getFixedCosts, deleteFixedCost } from "@/lib/storage"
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

export function FixedCostsTable() {
  const { toast } = useToast()
  const router = useRouter()
  const isMobile = useMobile()
  const [fixedCosts, setFixedCosts] = useState<FixedCost[]>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = useState({})
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [fixedCostToDelete, setFixedCostToDelete] = useState<FixedCost | null>(null)

  // Memoizar os dados da tabela para evitar recálculos desnecessários
  const memoizedData = useMemo(() => fixedCosts, [fixedCosts])

  const handleViewFixedCost = (id: string) => {
    router.push(`/custos-fixos/${id}/visualizar`)
  }

  const handleEditFixedCost = (id: string) => {
    router.push(`/custos-fixos/${id}`)
  }

  // Carregar dados
  useEffect(() => {
    const loadFixedCosts = () => {
      setFixedCosts(getFixedCosts())
    }

    loadFixedCosts()

    // Adicionar um listener para quando a página ficar visível novamente
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadFixedCosts()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    // Limpar o listener quando o componente for desmontado
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [])

  // Função para excluir custo fixo
  const handleDeleteFixedCost = (fixedCost: FixedCost) => {
    setFixedCostToDelete(fixedCost)
    setDeleteDialogOpen(true)
  }

  // Confirmar exclusão
  const confirmDelete = () => {
    if (!fixedCostToDelete) return

    const success = deleteFixedCost(fixedCostToDelete.id)

    if (success) {
      toast({
        title: "Custo fixo excluído",
        description: `O custo fixo ${fixedCostToDelete.name} foi excluído com sucesso.`,
      })

      // Atualizar a lista
      setFixedCosts(getFixedCosts())
    } else {
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir o custo fixo.",
        variant: "destructive",
      })
    }

    setDeleteDialogOpen(false)
    setFixedCostToDelete(null)
  }

  // Colunas para visualização em desktop
  const desktopColumns = useMemo<ColumnDef<FixedCost>[]>(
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
        cell: ({ row }) => (
          <div className="text-center">
            <Badge variant="outline">{row.getValue("category")}</Badge>
          </div>
        ),
      },
      {
        accessorKey: "amount",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Valor Mensal
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => <div className="text-center font-medium">R$ {row.getValue("amount").toFixed(2)}</div>,
      },
      {
        accessorKey: "description",
        header: "Descrição",
        cell: ({ row }) => <div className="text-center">{row.getValue("description") || "Sem descrição"}</div>,
      },
      {
        id: "actions",
        header: "Ações",
        enableHiding: false,
        cell: ({ row }) => {
          const fixedCost = row.original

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
                      navigator.clipboard.writeText(fixedCost.id)
                      toast({
                        title: "ID copiado",
                        description:
                          "O ID do custo fixo foi copiado para a área de transferência. Útil para referência em integrações ou suporte técnico.",
                      })
                    }}
                  >
                    Copiar ID
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleViewFixedCost(fixedCost.id)}>
                    <Eye className="mr-2 h-4 w-4" />
                    Visualizar
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleEditFixedCost(fixedCost.id)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteFixedCost(fixedCost)}>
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
  const mobileColumns = useMemo<ColumnDef<FixedCost>[]>(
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
        accessorKey: "amount",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="w-full justify-center"
            >
              Valor
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        },
        cell: ({ row }) => <div className="text-center">R$ {row.getValue("amount").toFixed(2)}</div>,
      },
      {
        id: "actions",
        header: "Ações",
        cell: ({ row }) => {
          const fixedCost = row.original

          return (
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="icon" onClick={() => handleViewFixedCost(fixedCost.id)}>
                <Eye className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleEditFixedCost(fixedCost.id)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleDeleteFixedCost(fixedCost)}>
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
          placeholder="Filtrar custos fixos..."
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
          {table.getFilteredRowModel().rows.length} custo(s) fixo(s) encontrado(s).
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
              Tem certeza que deseja excluir o custo fixo {fixedCostToDelete?.name}? Esta ação não pode ser desfeita.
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
