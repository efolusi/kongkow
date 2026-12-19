"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "@/components/shared/theme-provider"

/**
 * Light/dark switch for the signed-out landing header. Reuses the app's own
 * ThemeProvider, so an anonymous visitor still gets the system preference by
 * default and their explicit choice carries into the product after sign-in.
 */
export function LandingThemeToggle({
  labelToLight = "Switch to light theme",
  labelToDark = "Switch to dark theme",
}: {
  labelToLight?: string
  labelToDark?: string
}) {
  const { theme, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? labelToLight : labelToDark}
      className="kl-iconbtn"
    >
      <Sun className="size-4 dark:hidden" aria-hidden />
      <Moon className="hidden size-4 dark:block" aria-hidden />
    </button>
  )
}
