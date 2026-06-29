import { createClient } from '@supabase/supabase-js'

// อ่านค่าจาก env (Vite expose เฉพาะตัวที่ขึ้นต้น VITE_)
// ค่าจริงอยู่ใน .env.local (gitignored) — ห้าม commit
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// เตือนตั้งแต่ตอนโหลดถ้ายังไม่ได้ตั้ง env — กัน error งงๆ ตอน query
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'ยังไม่ได้ตั้งค่า Supabase env — สร้าง .env.local แล้วใส่ VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY ' +
      '(ก็อปจาก Supabase → Settings → API)'
  )
}

// anon public key ปลอดภัยที่จะอยู่ฝั่ง client — ความปลอดภัยจริงมาจาก RLS ใน DB
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
