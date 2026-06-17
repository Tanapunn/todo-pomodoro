import { useCallback, useEffect, useState } from "react"

export type Theme = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

const STORAGE_KEY = "focus-theme"
const MEDIA = "(prefers-color-scheme: dark)"

function systemPrefersDark(): boolean {
  return window.matchMedia(MEDIA).matches
}

function apply(resolved: ResolvedTheme): void {
  document.documentElement.classList.toggle("dark", resolved === "dark")
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(
    () => (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "system",
  )
  const [systemDark, setSystemDark] = useState<boolean>(systemPrefersDark)

  // resolved คำนวณตอน render — ไม่ต้องเก็บเป็น state แยก
  const resolved: ResolvedTheme =
    theme === "system" ? (systemDark ? "dark" : "light") : theme

  // ฟังการเปลี่ยน OS theme (setState อยู่ใน callback ไม่ใช่ใน effect body)
  useEffect(() => {
    const mq = window.matchMedia(MEDIA)
    const onChange = () => setSystemDark(mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  // ซิงค์ .dark กับ DOM (side effect ภายนอกล้วน)
  useEffect(() => {
    apply(resolved)
  }, [resolved])

  const setTheme = useCallback((t: Theme) => {
    localStorage.setItem(STORAGE_KEY, t)
    setThemeState(t)
  }, [])

  const toggle = useCallback(() => {
    setTheme(resolved === "dark" ? "light" : "dark")
  }, [resolved, setTheme])

  return { theme, resolved, setTheme, toggle }
}
