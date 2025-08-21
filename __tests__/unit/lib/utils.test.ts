import { cn } from "@/lib/utils"

describe("Utils", () => {
  describe("cn function", () => {
    test("should merge class names correctly", () => {
      // Teste básico
      expect(cn("class1", "class2")).toBe("class1 class2")

      // Teste com condicionais
      expect(cn("class1", true && "class2", false && "class3")).toBe("class1 class2")

      // Teste com objetos
      expect(cn("class1", { class2: true, class3: false })).toBe("class1 class2")

      // Teste com arrays
      expect(cn("class1", ["class2", "class3"])).toBe("class1 class2 class3")

      // Teste com valores undefined/null
      expect(cn("class1", undefined, null, "class2")).toBe("class1 class2")
    })
  })
})
