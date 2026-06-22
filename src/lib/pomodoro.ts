import type { Settings, TimerMode } from "@/types/todo"

/** เปิดด้วย VITE_DEV_MODE=true → ทุกโหมดเหลือ 5 วินาที สำหรับ test */
export const DEV_MODE = import.meta.env.VITE_DEV_MODE === "true"

const DEV_SECONDS = 5

/** จำนวนวินาทีของแต่ละโหมด อ่านจาก settings (หรือ 5 วิ ใน DEV_MODE) */
export function modeSeconds(mode: TimerMode, settings: Settings): number {
  if (DEV_MODE) return DEV_SECONDS
  switch (mode) {
    case "pomodoro":
      return settings.focusDuration * 60
    case "shortBreak":
      return settings.shortBreakDuration * 60
    case "longBreak":
      return settings.longBreakDuration * 60
  }
}

/** ป้ายชื่อโหมดสำหรับ tab + tab title */
export const MODE_LABEL: Record<TimerMode, string> = {
  pomodoro: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
}

/** สีของแต่ละโหมด (ใช้กับวงกลม progress) */
export const MODE_COLOR: Record<TimerMode, string> = {
  pomodoro: "#E24B4A",
  shortBreak: "#639922",
  longBreak: "#3B82C4",
}

/** วินาที → "MM:SS" */
export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

/** ขอ permission แจ้งเตือน (เรียกตอนผู้ใช้กด start) */
export function ensureNotificationPermission(): void {
  if ("Notification" in window && Notification.permission === "default") {
    void Notification.requestPermission()
  }
}

/** แสดง browser notification ถ้าได้รับอนุญาต */
export function notify(title: string, body: string): void {
  if (!("Notification" in window)) return
  if (Notification.permission === "granted") {
    new Notification(title, { body })
  }
}
