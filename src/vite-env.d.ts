/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true" → Pomodoro รัน 5 วินาทีแทน 25 นาที (สำหรับ test) */
  readonly VITE_DEV_MODE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
