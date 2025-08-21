"use client"

import { renderHook, act } from "@testing-library/react"
import { useMobile } from "@/hooks/use-mobile"

describe("useMobile Hook", () => {
  const originalInnerWidth = window.innerWidth

  afterEach(() => {
    // Restaurar o innerWidth original após cada teste
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      value: originalInnerWidth,
    })
  })

  test("should return false for desktop viewport", () => {
    // Configurar largura de desktop
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      value: 1024,
    })

    const { result } = renderHook(() => useMobile())

    expect(result.current).toBe(false)
  })

  test("should return true for mobile viewport", () => {
    // Configurar largura de mobile
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      value: 480,
    })

    const { result } = renderHook(() => useMobile())

    expect(result.current).toBe(true)
  })

  test("should update when window is resized", () => {
    // Iniciar com desktop
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      value: 1024,
    })

    const { result } = renderHook(() => useMobile())
    expect(result.current).toBe(false)

    // Simular redimensionamento para mobile
    act(() => {
      Object.defineProperty(window, "innerWidth", {
        writable: true,
        value: 480,
      })
      window.dispatchEvent(new Event("resize"))
    })

    expect(result.current).toBe(true)
  })
})
