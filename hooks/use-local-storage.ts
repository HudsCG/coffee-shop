"use client"

import { useState, useEffect } from "react"

// Hook genérico para gerenciar dados no localStorage
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  // Função para obter o valor inicial
  const readValue = (): T => {
    if (typeof window === "undefined") {
      return initialValue
    }

    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.warn(`Erro ao ler localStorage key "${key}":`, error)
      return initialValue
    }
  }

  // Estado para armazenar o valor
  const [storedValue, setStoredValue] = useState<T>(readValue)

  // Função para atualizar o valor no localStorage e no estado
  const setValue = (value: T) => {
    try {
      // Permitir que o valor seja uma função
      const valueToStore = value instanceof Function ? value(storedValue) : value

      // Salvar no estado
      setStoredValue(valueToStore)

      // Salvar no localStorage
      if (typeof window !== "undefined") {
        window.localStorage.setItem(key, JSON.stringify(valueToStore))

        // Disparar um evento para notificar outros componentes
        window.dispatchEvent(new Event("local-storage-update"))
      }
    } catch (error) {
      console.warn(`Erro ao salvar localStorage key "${key}":`, error)
    }
  }

  // Escutar mudanças em outras instâncias/abas
  useEffect(() => {
    const handleStorageChange = () => {
      setStoredValue(readValue())
    }

    // Escutar o evento personalizado
    window.addEventListener("local-storage-update", handleStorageChange)
    // Escutar o evento nativo do localStorage
    window.addEventListener("storage", handleStorageChange)

    return () => {
      window.removeEventListener("local-storage-update", handleStorageChange)
      window.removeEventListener("storage", handleStorageChange)
    }
  }, [])

  return [storedValue, setValue]
}
