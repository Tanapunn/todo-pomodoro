import type { AlarmSound, BackgroundSound } from "@/types/todo"

/**
 * Sound engine — synthesize ทุกเสียงด้วย Web Audio API
 * เพื่อให้ทำงานได้ออฟไลน์/ไม่ต้องมีไฟล์เสียง binary ใน repo
 * (alarm = เล่นครั้งเดียวเมื่อหมดเวลา, background = loop ระหว่างโฟกัส)
 */

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!Ctor) return null
    audioCtx ??= new Ctor()
    if (audioCtx.state === "suspended") void audioCtx.resume()
    return audioCtx
  } catch {
    return null
  }
}

/** ตัวเลือก alarm สำหรับ dropdown ใน Settings */
export const ALARM_OPTIONS: { value: AlarmSound; label: string }[] = [
  { value: "beep", label: "Beep" },
  { value: "digital", label: "Digital" },
  { value: "bell", label: "Bell" },
  { value: "chime", label: "Chime" },
]

/** ตัวเลือก background sound (รวม "ปิด") */
export const BACKGROUND_OPTIONS: { value: BackgroundSound | "off"; label: string }[] = [
  { value: "off", label: "ปิด" },
  { value: "rain", label: "ฝนตก 🌧️" },
  { value: "white", label: "White noise ⚪" },
  { value: "brown", label: "Brown noise 🟤" },
]

/** เล่นโน้ตสั้นๆ ด้วย oscillator */
function tone(
  ctx: AudioContext,
  at: number,
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  peak = 0.3,
) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(at)
  osc.stop(at + duration + 0.02)
}

/** เล่นเสียง alarm เมื่อหมดเวลา (เลือกแบบได้จาก settings) */
export function playAlarm(sound: AlarmSound): void {
  const ctx = getCtx()
  if (!ctx) return
  const now = ctx.currentTime

  switch (sound) {
    case "beep":
      for (let i = 0; i < 3; i++) tone(ctx, now + i * 0.25, 880, 0.2)
      break
    case "digital":
      for (let i = 0; i < 4; i++) tone(ctx, now + i * 0.16, 1320, 0.09, "square", 0.18)
      break
    case "bell": {
      // โน้ตหลัก + overtone จางๆ ให้คล้ายระฆัง
      tone(ctx, now, 660, 1.4, "sine", 0.3)
      tone(ctx, now, 1320, 1.2, "sine", 0.12)
      tone(ctx, now, 1980, 0.9, "sine", 0.06)
      break
    }
    case "chime": {
      const notes = [523.25, 659.25, 783.99, 1046.5] // C E G C
      notes.forEach((f, i) => tone(ctx, now + i * 0.18, f, 0.5, "triangle", 0.25))
      break
    }
  }
}

// ───────────────────────── Background sound ─────────────────────────

interface BgHandle {
  stop: () => void
}

let currentBg: BgHandle | null = null

/** สร้าง buffer noise สีต่างๆ (white / brown) ความยาว ~2 วินาที loop ได้ */
function makeNoiseBuffer(ctx: AudioContext, kind: "white" | "brown"): AudioBuffer {
  const length = ctx.sampleRate * 2
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < length; i++) {
    const wnoise = Math.random() * 2 - 1
    if (kind === "brown") {
      last = (last + 0.02 * wnoise) / 1.02
      data[i] = last * 3.5
    } else {
      data[i] = wnoise
    }
  }
  return buffer
}

/**
 * เริ่มเล่น background sound แบบ loop
 * คืน handle ไว้ stop — ถ้าเรียกซ้ำจะหยุดของเดิมก่อน
 */
export function startBackground(sound: BackgroundSound): void {
  stopBackground()
  const ctx = getCtx()
  if (!ctx) return

  const src = ctx.createBufferSource()
  const gain = ctx.createGain()
  gain.gain.value = 0.0001

  if (sound === "rain") {
    // noise ผ่าน bandpass + lowpass ให้นุ่มคล้ายเสียงฝน
    src.buffer = makeNoiseBuffer(ctx, "white")
    const bp = ctx.createBiquadFilter()
    bp.type = "bandpass"
    bp.frequency.value = 1200
    bp.Q.value = 0.5
    const lp = ctx.createBiquadFilter()
    lp.type = "lowpass"
    lp.frequency.value = 4000
    src.connect(bp).connect(lp).connect(gain).connect(ctx.destination)
  } else {
    src.buffer = makeNoiseBuffer(ctx, sound === "brown" ? "brown" : "white")
    src.connect(gain).connect(ctx.destination)
  }

  src.loop = true
  src.start()
  // fade-in นุ่มๆ
  const target = sound === "white" ? 0.08 : 0.18
  gain.gain.exponentialRampToValueAtTime(target, ctx.currentTime + 0.6)

  currentBg = {
    stop: () => {
      try {
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3)
        src.stop(ctx.currentTime + 0.35)
      } catch {
        // ignore ถ้า node ถูกหยุดไปแล้ว
      }
    },
  }
}

/** หยุด background sound (ถ้ากำลังเล่นอยู่) */
export function stopBackground(): void {
  currentBg?.stop()
  currentBg = null
}
