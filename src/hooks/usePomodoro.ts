import { useCallback, useEffect, useRef, useState } from "react"
import {
  BREAK_SECONDS,
  FOCUS_SECONDS,
  ensureNotificationPermission,
  notify,
  playBeep,
} from "@/lib/pomodoro"

export type PomodoroMode = "focus" | "break"

export interface PomodoroController {
  mode: PomodoroMode
  secondsLeft: number
  isRunning: boolean
  /** หลังโฟกัสจบ: รอผู้ใช้ตัดสินใจว่าจะพักไหม */
  pendingBreak: boolean
  /** ความคืบหน้า 0–1 ของรอบปัจจุบัน */
  progress: number
  start: () => void
  pause: () => void
  reset: () => void
  acceptBreak: () => void
  skipBreak: () => void
}

/**
 * จับเวลา Pomodoro หนึ่งงาน
 * @param onSessionComplete เรียกเมื่อรอบ "focus" ครบ (ใช้ +1 pomodoroCount)
 */
export function usePomodoro(onSessionComplete: () => void): PomodoroController {
  const [mode, setMode] = useState<PomodoroMode>("focus")
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS)
  const [isRunning, setIsRunning] = useState(false)
  const [pendingBreak, setPendingBreak] = useState(false)

  // เก็บ callback ล่าสุดไว้ใน ref กัน stale closure
  const onComplete = useRef(onSessionComplete)
  onComplete.current = onSessionComplete

  // นับถอยหลังทุก 1 วินาที
  useEffect(() => {
    if (!isRunning) return
    const id = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [isRunning])

  // จัดการเมื่อเวลาหมด
  useEffect(() => {
    if (!isRunning || secondsLeft > 0) return
    setIsRunning(false)
    playBeep()

    if (mode === "focus") {
      onComplete.current()
      notify("หมดเวลาโฟกัส 🍅", "ครบ 1 เซสชันแล้ว พักสัก 5 นาทีไหม?")
      setPendingBreak(true) // พักอัตโนมัติ — ถามก่อน
    } else {
      notify("หมดเวลาพัก ☕", "พร้อมโฟกัสรอบต่อไปแล้ว!")
      setMode("focus")
      setSecondsLeft(FOCUS_SECONDS)
    }
  }, [isRunning, secondsLeft, mode])

  const start = useCallback(() => {
    ensureNotificationPermission()
    setIsRunning(true)
  }, [])

  const pause = useCallback(() => setIsRunning(false), [])

  const reset = useCallback(() => {
    setIsRunning(false)
    setPendingBreak(false)
    setMode("focus")
    setSecondsLeft(FOCUS_SECONDS)
  }, [])

  const acceptBreak = useCallback(() => {
    setPendingBreak(false)
    setMode("break")
    setSecondsLeft(BREAK_SECONDS)
    setIsRunning(true)
  }, [])

  const skipBreak = useCallback(() => {
    setPendingBreak(false)
    setMode("focus")
    setSecondsLeft(FOCUS_SECONDS)
  }, [])

  const total = mode === "focus" ? FOCUS_SECONDS : BREAK_SECONDS
  const progress = total === 0 ? 0 : (total - secondsLeft) / total

  return {
    mode,
    secondsLeft,
    isRunning,
    pendingBreak,
    progress,
    start,
    pause,
    reset,
    acceptBreak,
    skipBreak,
  }
}
