"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"

interface PriceMarginCalculatorProps {
  cost: number
  onPriceChange: (price: number) => void
  onMarginChange: (margin: number) => void
  initialPrice?: number
  initialMargin?: number
  readOnly?: boolean
}

export function PriceMarginCalculator({
  cost,
  onPriceChange,
  onMarginChange,
  initialPrice = 0,
  initialMargin = 0,
  readOnly = false,
}: PriceMarginCalculatorProps) {
  const [price, setPrice] = useState(initialPrice)
  const [margin, setMargin] = useState(initialMargin)
  const [isUpdatingPrice, setIsUpdatingPrice] = useState(false)
  const [isUpdatingMargin, setIsUpdatingMargin] = useState(false)

  // Substituir os dois useEffect separados para preço e margem por um único efeito mais eficiente
  useEffect(() => {
    // Evitar cálculos quando o custo é zero ou durante carregamento inicial
    if (cost <= 0) return

    // Determinar qual valor foi alterado pelo usuário
    if (isUpdatingPrice && price > 0) {
      // Calcular margem com base no preço
      const calculatedMargin = ((price - cost) / price) * 100
      const roundedMargin = Number.parseFloat(calculatedMargin.toFixed(2))
      setMargin(roundedMargin)
      onMarginChange(roundedMargin)
      setIsUpdatingPrice(false)
    } else if (isUpdatingMargin && margin >= 0 && margin < 100) {
      // Calcular preço com base na margem
      const calculatedPrice = cost / (1 - margin / 100)
      const roundedPrice = Number.parseFloat(calculatedPrice.toFixed(2))
      setPrice(roundedPrice)
      onPriceChange(roundedPrice)
      setIsUpdatingMargin(false)
    }
  }, [price, margin, cost, onPriceChange, onMarginChange, isUpdatingPrice, isUpdatingMargin])

  // Atualizar quando o custo mudar
  useEffect(() => {
    if (cost <= 0 || isUpdatingPrice || isUpdatingMargin) return

    // Se já temos um preço, recalcular a margem
    if (price > 0) {
      const calculatedMargin = ((price - cost) / price) * 100
      setMargin(Number.parseFloat(calculatedMargin.toFixed(2)))
      onMarginChange(Number.parseFloat(calculatedMargin.toFixed(2)))
    }
    // Se já temos uma margem, recalcular o preço
    else if (margin > 0) {
      const calculatedPrice = cost / (1 - margin / 100)
      setPrice(Number.parseFloat(calculatedPrice.toFixed(2)))
      onPriceChange(Number.parseFloat(calculatedPrice.toFixed(2)))
    }
  }, [cost])

  // Atualizar valores iniciais quando mudarem
  useEffect(() => {
    if (initialPrice > 0 && Math.abs(initialPrice - price) > 0.01) {
      setPrice(initialPrice)
    }
    if (initialMargin > 0 && Math.abs(initialMargin - margin) > 0.01) {
      setMargin(initialMargin)
    }
  }, [initialPrice, initialMargin])

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Converter a string para número, garantindo que use ponto como separador decimal
    const inputValue = e.target.value.replace(",", ".")
    const newPrice = Number.parseFloat(inputValue)

    if (!isNaN(newPrice)) {
      setPrice(newPrice)
      setIsUpdatingPrice(true)
      // Chamar o callback imediatamente para garantir que o valor seja atualizado no formulário pai
      onPriceChange(newPrice)
    }
  }

  const handleMarginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMargin = Number.parseFloat(e.target.value)
    if (!isNaN(newMargin)) {
      setMargin(newMargin)
      setIsUpdatingMargin(true)
    }
  }

  // Calcular a margem de contribuição em R$
  const contributionMargin = price - cost

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="price">Preço Sugerido (R$)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={handlePriceChange}
              disabled={readOnly}
              placeholder="0.00"
            />
            <p className="text-sm text-muted-foreground">Preço de venda sugerido para o produto.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="margin">Margem Desejada (%)</Label>
            <Input
              id="margin"
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={margin}
              onChange={handleMarginChange}
              disabled={readOnly}
              placeholder="0.00"
            />
            <p className="text-sm text-muted-foreground">Margem de lucro desejada para o produto.</p>
          </div>

          <div className="md:col-span-2">
            <div className="bg-muted p-4 rounded-md">
              <h4 className="text-md font-medium mb-2">Resumo Financeiro</h4>
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Custo</p>
                  <p className="font-medium">R$ {cost.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Preço</p>
                  <p className="font-medium">R$ {price.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Margem (%)</p>
                  <p className="font-medium">{margin.toFixed(2)}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Margem de Contribuição</p>
                  <p className="font-medium">R$ {contributionMargin.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
