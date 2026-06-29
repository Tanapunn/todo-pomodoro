import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import type { Session, User } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"

interface AuthContextValue {
  session: Session | null
  user: User | null
  loading: boolean // true จนกว่าจะรู้ผล session ครั้งแรก (กัน flash AuthPage)
  signUp: (email: string, password: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

/** แปลง error จาก Supabase เป็นข้อความไทยที่ผู้ใช้เข้าใจ */
function toThaiError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes("already registered") || m.includes("already been registered"))
    return "อีเมลนี้ถูกใช้สมัครไปแล้ว ลองเข้าสู่ระบบแทน"
  if (m.includes("invalid login credentials"))
    return "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
  if (m.includes("password should be at least"))
    return "รหัสผ่านสั้นเกินไป (อย่างน้อย 6 ตัวอักษร)"
  if (m.includes("unable to validate email") || m.includes("invalid email"))
    return "รูปแบบอีเมลไม่ถูกต้อง"
  if (m.includes("email not confirmed"))
    return "ยังไม่ได้ยืนยันอีเมล กรุณาเช็คกล่องอีเมล"
  return message
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // อ่าน session ที่ค้างอยู่ (ถ้าเคย login ไว้)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    // ฟังการเปลี่ยนแปลง auth (login / logout / token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signUp(email: string, password: string) {
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) throw new Error(toThaiError(error.message))
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(toThaiError(error.message))
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(toThaiError(error.message))
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        signUp,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth ต้องอยู่ภายใน <AuthProvider>")
  return ctx
}
