/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true" → Pomodoro รัน 5 วินาทีแทน 25 นาที (สำหรับ test) */
  readonly VITE_DEV_MODE?: string
  /** Supabase Project URL (Settings → API) */
  readonly VITE_SUPABASE_URL?: string
  /** Supabase anon public key (Settings → API) — ปลอดภัยฝั่ง client */
  readonly VITE_SUPABASE_ANON_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
