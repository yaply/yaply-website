"use client"

import { useTheme } from "next-themes"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

export function ThemeMonitor() {
  const { theme, resolvedTheme, systemTheme } = useTheme()
  const pathname = usePathname()

  useEffect(() => {
    console.log("🎭 ThemeMonitor: Page loaded -", pathname)
    console.log("🎭 ThemeMonitor: Current theme:", theme)
    console.log("🎭 ThemeMonitor: Resolved theme:", resolvedTheme)
    console.log("🎭 ThemeMonitor: System theme:", systemTheme)
  }, [pathname, theme, resolvedTheme, systemTheme])

  return null // This component only logs, doesn't render anything
}