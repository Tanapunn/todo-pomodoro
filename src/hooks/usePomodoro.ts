import { useCallback, useEffect, useRef, useState } from "react"
import type { Settings, TimerMode } from "@/types/todo"
import {
  MODE_LABEL,
  ensureNotificationPermission,
  modeSeconds,
  notify,
} from "@/lib/pomodoro"
import { playAlarm, startBackground, stopBackground } from "@/lib/sounds"

export interface PomodoroController {
  mode: TimerMode
  secondsLeft: number
  isRunning: boolean
  /** ความคืบหน้า 0–1 ของรอบปัจจุบัน */
  progress: number
  /** จำนวน pomodoro ที่ทำครบในเซสชันนี้ (ใช้ตัดสิน long break) */
  completedPomodoros: number
  /** ผู้ใช้ปิดเสียงพื้นหลังชั่วคราวหรือไม่ */
  bgMuted: boolean
  start: () => void
  pause: () => void
  reset: () => void
  /** สลับโหมดเอง (กด tab) — หยุด timer แล้วตั้งเวลาใหม่ */
  switchMode: (mode: TimerMode) => void
  toggleBgMuted: () => void
}

/**
 * จับเวลา Pomodoro หนึ่งงาน (timestamp-based กัน drift)
 * รองรับ 3 โหมด, อ่านเวลาจาก settings, auto สลับเมื่อหมดเวลา
 * @param settings ค่า duration/interval/เสียง จาก store
 * @param onSessionComplete เรียกเมื่อรอบ "pomodoro" ครบ (ใช้ +1 pomodoroCount)
 */
export function usePomodoro(
  settings: Settings,
  onSessionComplete: () => void,
): PomodoroController {
  const [mode, setMode] = useState<TimerMode>("pomodoro")
  const [secondsLeft, setSecondsLeft] = useState(() => modeSeconds("pomodoro", settings))
  const [isRunning, setIsRunning] = useState(false)
  const [completedPomodoros, setCompletedPomodoros] = useState(0)
  const [bgMuted, setBgMuted] = useState(false)
  // เวลาสิ้นสุด (epoch ms) ของรอบที่กำลังเดิน — null = หยุดอยู่
  const [endTime, setEndTime] = useState<number | null>(null)

  // เก็บค่าล่าสุดไว้ใน ref กัน stale closure ใน callback ของ interval
  const onComplete = useRef(onSessionComplete)
  const settingsRef = useRef(settings)
  const modeRef = useRef(mode)
  const secondsLeftRef = useRef(secondsLeft)
  const completedRef = useRef(completedPomodoros)
  useEffect(() => {
    onComplete.current = onSessionComplete
  }, [onSessionComplete])
  useEffect(() => {
    settingsRef.current = settings
  }, [settings])
  useEffect(() => {
    modeRef.current = mode
  }, [mode])
  useEffect(() => {
    secondsLeftRef.current = secondsLeft
  }, [secondsLeft])
  useEffect(() => {
    completedRef.current = completedPomodoros
  }, [completedPomodoros])

  // ตั้งโหมด + รีเซ็ตเวลาให้ตรง duration ของโหมดนั้น
  const goToMode = useCallback((next: TimerMode, run: boolean) => {
    const secs = modeSeconds(next, settingsRef.current)
    setMode(next)
    setSecondsLeft(secs)
    if (run) {
      setEndTime(Date.now() + secs * 1000)
      setIsRunning(true)
    } else {
      setEndTime(null)
      setIsRunning(false)
    }
  }, [])

  // จัดการตอนหมดเวลา
  const finish = useCallback(() => {
    setIsRunning(false)
    setEndTime(null)
    const s = settingsRef.current
    playAlarm(s.alarmSound)

    if (modeRef.current === "pomodoro") {
      onComplete.current()
      const done = completedRef.current + 1
      setCompletedPomodoros(done)
      const isLong = done % s.longBreakInterval === 0
      const next: TimerMode = isLong ? "longBreak" : "shortBreak"
      notify(
        "หมดเวลาโฟกัส 🍅",
        isLong ? "ครบรอบแล้ว พักยาวกันหน่อย!" : "พักสั้นๆ สัก 5 นาที",
      )
      goToMode(next, s.autoStartBreak)
    } else {
      notify("หมดเวลาพัก ☕", "พร้อมโฟกัสรอบต่อไปแล้ว!")
      goToMode("pomodoro", false)
    }
  }, [goToMode])

  // เดิน timer: อัพเดตทุก 250ms + เรียก finish ใน callback (ไม่ใช่ใน effect body)
  useEffect(() => {
    if (!isRunning || endTime === null) return
    const id = setInterval(() => {
      const remain = Math.max(0, Math.round((endTime - Date.now()) / 1000))
      setSecondsLeft(remain)
      if (remain <= 0) {
        clearInterval(id)
        finish()
      }
    }, 250)
    return () => clearInterval(id)
  }, [isRunning, endTime, finish])

  // background sound: เล่นเฉพาะตอนโฟกัสกำลังเดิน + เลือกไว้ + ไม่ได้ mute
  useEffect(() => {
    const active =
      mode === "pomodoro" && isRunning && settings.backgroundSound !== null && !bgMuted
    if (active) startBackground(settings.backgroundSound!)
    else stopBackground()
  }, [mode, isRunning, settings.backgroundSound, bgMuted])

  // หยุดเสียงพื้นหลังเมื่อ unmount (ปิด modal)
  useEffect(() => () => stopBackground(), [])

  // ปรับเวลาตาม settings ใหม่ถ้ายังไม่ได้เริ่มเดิน — adjust state ระหว่าง render
  // (React-recommended pattern แทนการ setState ใน effect)
  const durationSig = `${settings.focusDuration}-${settings.shortBreakDuration}-${settings.longBreakDuration}`
  const [seenSig, setSeenSig] = useState(durationSig)
  if (durationSig !== seenSig) {
    setSeenSig(durationSig)
    if (!isRunning) setSecondsLeft(modeSeconds(mode, settings))
  }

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
    setSecondsLeft(modeSeconds(modeRef.current, settingsRef.current))
  }, [])

  const switchMode = useCallback(
    (next: TimerMode) => goToMode(next, false),
    [goToMode],
  )

  const toggleBgMuted = useCallback(() => setBgMuted((m) => !m), [])

  const total = modeSeconds(mode, settings)
  const progress = total === 0 ? 0 : (total - secondsLeft) / total

  return {
    mode,
    secondsLeft,
    isRunning,
    progress,
    completedPomodoros,
    bgMuted,
    start,
    pause,
    reset,
    switchMode,
    toggleBgMuted,
  }
}

export { MODE_LABEL }
