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
 * จับเวลา Pomodoro หนึ่งงาน (timestamp-based กัน drift)
 * @param onSessionComplete เรียกเมื่อรอบ "focus" ครบ (ใช้ +1 pomodoroCount)
 */
export function usePomodoro(onSessionComplete: () => void): PomodoroController {
  const [mode, setMode] = useState<PomodoroMode>("focus")
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS)
  const [isRunning, setIsRunning] = useState(false)
  const [pendingBreak, setPendingBreak] = useState(false)
  // เวลาสิ้นสุด (epoch ms) ของรอบที่กำลังเดิน — null = หยุดอยู่
  const [endTime, setEndTime] = useState<number | null>(null)

  // เก็บ callback ล่าสุดไว้ใน ref กัน stale closure (อัพเดตใน effect ไม่ใช่ตอน render)
  const onComplete = useRef(onSessionComplete)
  useEffect(() => {
    onComplete.current = onSessionComplete
  }, [onSessionComplete])

  // mode ปัจจุบันอ่านใน callback ของ interval
  const modeRef = useRef(mode)
  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  // secondsLeft ล่าสุดสำหรับคำนวณ endTime ตอนกด start
  const secondsLeftRef = useRef(secondsLeft)
  useEffect(() => {
    secondsLeftRef.current = secondsLeft
  }, [secondsLeft])

  // เดิน timer: อัพเดตทุก 250ms + จัดการตอนหมดเวลาใน callback (ไม่ใช่ใน effect body)
  useEffect(() => {
    if (!isRunning || endTime === null) return

    const finish = () => {
      setIsRunning(false)
      setEndTime(null)
      playBeep()
      if (modeRef.current === "focus") {
        onComplete.current()
        notify("หมดเวลาโฟกัส 🍅", "ครบ 1 เซสชันแล้ว พักสัก 5 นาทีไหม?")
        setPendingBreak(true) // พักอัตโนมัติ — ถามก่อน
      } else {
        notify("หมดเวลาพัก ☕", "พร้อมโฟกัสรอบต่อไปแล้ว!")
        setMode("focus")
        setSecondsLeft(FOCUS_SECONDS)
      }
    }

    const id = setInterval(() => {
      const remain = Math.max(0, Math.round((endTime - Date.now()) / 1000))
      setSecondsLeft(remain)
      if (remain <= 0) {
        clearInterval(id)
        finish()
      }
    }, 250)
    return () => clearInterval(id)
  }, [isRunning, endTime])

  const start = useCallback(() => {
    ensureNotificationPermission()
    setEndTime(Date.now() + secondsLeftRef.current * 1000)
    setIsRunning(true)
  }, [])

  const pause = useCallback(() => {
    setIsRunning(false)
    setEndTime(null)
  }, [])

  const reset = useCallback(() => {
    setIsRunning(false)
    setEndTime(null)
    setPendingBreak(false)
    setMode("focus")
    setSecondsLeft(FOCUS_SECONDS)
  }, [])

  const acceptBreak = useCallback(() => {
    setPendingBreak(false)
    setMode("break")
    setSecondsLeft(BREAK_SECONDS)
    setEndTime(Date.now() + BREAK_SECONDS * 1000)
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
