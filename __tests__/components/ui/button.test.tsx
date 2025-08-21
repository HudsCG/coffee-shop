"use client"

import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Button } from "@/components/ui/button"

describe("Button Component", () => {
  test("renders button with children", () => {
    render(<Button>Click me</Button>)

    const button = screen.getByRole("button", { name: /click me/i })
    expect(button).toBeInTheDocument()
  })

  test("applies variant classes correctly", () => {
    render(
      <>
        <Button variant="default">Default</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
      </>,
    )

    const defaultButton = screen.getByRole("button", { name: /default/i })
    const destructiveButton = screen.getByRole("button", { name: /destructive/i })
    const outlineButton = screen.getByRole("button", { name: /outline/i })
    const secondaryButton = screen.getByRole("button", { name: /secondary/i })
    const ghostButton = screen.getByRole("button", { name: /ghost/i })
    const linkButton = screen.getByRole("button", { name: /link/i })

    // Verificar se as classes corretas são aplicadas
    expect(defaultButton).toHaveClass("bg-primary")
    expect(destructiveButton).toHaveClass("bg-destructive")
    expect(outlineButton).toHaveClass("border")
    expect(secondaryButton).toHaveClass("bg-secondary")
    expect(ghostButton).toHaveClass("hover:bg-accent")
    expect(linkButton).toHaveClass("text-primary")
  })

  test("applies size classes correctly", () => {
    render(
      <>
        <Button size="default">Default</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button size="icon">Icon</Button>
      </>,
    )

    const defaultButton = screen.getByRole("button", { name: /default/i })
    const smallButton = screen.getByRole("button", { name: /small/i })
    const largeButton = screen.getByRole("button", { name: /large/i })
    const iconButton = screen.getByRole("button", { name: /icon/i })

    // Verificar se as classes corretas são aplicadas
    expect(defaultButton).toHaveClass("h-10 px-4 py-2")
    expect(smallButton).toHaveClass("h-9 px-3")
    expect(largeButton).toHaveClass("h-11 px-8")
    expect(iconButton).toHaveClass("h-10 w-10")
  })

  test("calls onClick handler when clicked", async () => {
    const handleClick = jest.fn()

    render(<Button onClick={handleClick}>Click me</Button>)

    const button = screen.getByRole("button", { name: /click me/i })
    await userEvent.click(button)

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  test("is disabled when disabled prop is true", async () => {
    const handleClick = jest.fn()

    render(
      <Button disabled onClick={handleClick}>
        Disabled
      </Button>,
    )

    const button = screen.getByRole("button", { name: /disabled/i })
    expect(button).toBeDisabled()

    await userEvent.click(button)
    expect(handleClick).not.toHaveBeenCalled()
  })
})
