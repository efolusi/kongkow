"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "@/components/shared/theme-provider"

/**
 * Light/dark switch for the landing header. Uses the site's ThemeProvider, so a
 * visitor gets the system preference until they choose a theme themselves.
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
      className="kk-iconbtn"
    >
      <Sun className="size-4 dark:hidden" aria-hidden />
      <Moon className="hidden size-4 dark:block" aria-hidden />
    </button>
  )
}
