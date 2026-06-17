/** เปิดด้วย VITE_DEV_MODE=true → timer 5 วินาที สำหรับ test */
export const DEV_MODE = import.meta.env.VITE_DEV_MODE === "true"

export const FOCUS_SECONDS = DEV_MODE ? 5 : 25 * 60
export const BREAK_SECONDS = DEV_MODE ? 5 : 5 * 60

/** วินาที → "MM:SS" */
export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

let audioCtx: AudioContext | null = null

/** เล่นเสียง beep 3 ครั้งสั้นๆ ด้วย Web Audio API */
export function playBeep(): void {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    audioCtx ??= new Ctor()
    const ctx = audioCtx
    if (ctx.state === "suspended") void ctx.resume()

    const now = ctx.currentTime
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.value = 880
      const t = now + i * 0.25
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.22)
    }
  } catch {
    // เงียบไว้ถ้า browser บล็อก audio
  }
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
