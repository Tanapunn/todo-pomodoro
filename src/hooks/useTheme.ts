import { useCallback, useEffect, useState } from "react"

export type Theme = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

const STORAGE_KEY = "focus-theme"

function systemPrefersDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

function resolve(theme: Theme): ResolvedTheme {
  if (theme === "system") return systemPrefersDark() ? "dark" : "light"
  return theme
}

function apply(resolved: ResolvedTheme): void {
  document.documentElement.classList.toggle("dark", resolved === "dark")
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(
    () => (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "system",
  )
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolve(theme))

  useEffect(() => {
    const r = resolve(theme)
    setResolved(r)
    apply(r)

    // ตาม system preference เมื่อเลือกโหมด system
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => {
      if (theme === "system") {
        const next = systemPrefersDark() ? "dark" : "light"
        setResolved(next)
        apply(next)
      }
    }
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [theme])

  const setTheme = useCallback((t: Theme) => {
    localStorage.setItem(STORAGE_KEY, t)
    setThemeState(t)
  }, [])

  const toggle = useCallback(() => {
    setTheme(resolve(theme) === "dark" ? "light" : "dark")
  }, [theme, setTheme])

  return { theme, resolved, setTheme, toggle }
}
