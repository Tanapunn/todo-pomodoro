import { create } from "zustand"
import { persist } from "zustand/middleware"
import { supabase } from "@/lib/supabase"
import {
  DEFAULT_POMODORO_TARGET,
  DEFAULT_SETTINGS,
  type NewTodoInput,
  type Priority,
  type Settings,
  type Todo,
  type TodoFilter,
} from "@/types/todo"

const STORAGE_KEY = "focus-todo-store"

const initialFilter: TodoFilter = {
  category: "all",
  priority: "all",
  searchText: "",
  hideCompleted: false,
  sortBy: "newest",
}

// ---- mapping snake_case (Postgres) ↔ camelCase (TypeScript) ----

/** row ที่ดึงมาจากตาราง todos (snake_case ตาม Postgres) */
interface TodoRow {
  id: string
  user_id: string
  title: string
  category: string | null
  priority: string | null
  tags: string[] | null
  completed: boolean
  pomodoro_count: number
  pomodoro_target: number
  created_at: string
}

/** แปลง DB row → Todo ที่ UI ใช้ */
function rowToTodo(r: TodoRow): Todo {
  return {
    id: r.id,
    userId: r.user_id,
    title: r.title,
    category: r.category ?? "",
    priority: (r.priority ?? "medium") as Priority,
    tags: r.tags ?? [],
    completed: r.completed,
    pomodoroCount: r.pomodoro_count,
    pomodoroTarget: r.pomodoro_target,
    createdAt: r.created_at,
  }
}

/** row จากตาราง user_settings (snake_case) */
interface SettingsRow {
  user_id: string
  focus_duration: number
  short_break: number
  long_break: number
  long_break_interval: number
  auto_start_break: boolean
  alarm_sound: string
  background_sound: string | null
}

/** แปลง DB row → Settings ที่ UI ใช้ */
function rowToSettings(r: SettingsRow): Settings {
  return {
    focusDuration: r.focus_duration,
    shortBreakDuration: r.short_break,
    longBreakDuration: r.long_break,
    longBreakInterval: r.long_break_interval,
    autoStartBreak: r.auto_start_break,
    alarmSound: r.alarm_sound as Settings["alarmSound"],
    backgroundSound: r.background_sound as Settings["backgroundSound"],
  }
}

/** แปลง Settings (บางส่วน) → payload snake_case สำหรับ update */
function settingsToRow(patch: Partial<Settings>): Record<string, unknown> {
  const row: Record<string, unknown> = {}
  if (patch.focusDuration !== undefined) row.focus_duration = patch.focusDuration
  if (patch.shortBreakDuration !== undefined) row.short_break = patch.shortBreakDuration
  if (patch.longBreakDuration !== undefined) row.long_break = patch.longBreakDuration
  if (patch.longBreakInterval !== undefined)
    row.long_break_interval = patch.longBreakInterval
  if (patch.autoStartBreak !== undefined) row.auto_start_break = patch.autoStartBreak
  if (patch.alarmSound !== undefined) row.alarm_sound = patch.alarmSound
  if (patch.backgroundSound !== undefined) row.background_sound = patch.backgroundSound
  return row
}

interface TodoState {
  todos: Todo[]
  filter: TodoFilter
  settings: Settings
  loading: boolean // กำลังโหลด todos ครั้งแรก
  settingsLoading: boolean // กำลังโหลด settings ครั้งแรก
  error: string | null // ข้อความ error ล่าสุด (แสดง toast/banner)

  /** ดึงงานของ user ที่ login (RLS กรอง user_id ให้เอง) — เรียกตอน login เสร็จ */
  fetchTodos: () => Promise<void>
  /** เพิ่มงานใหม่ — DB ใส่ id/user_id/createdAt/defaults เอง */
  addTodo: (input: NewTodoInput) => Promise<void>
  /** ลบงาน */
  removeTodo: (id: string) => Promise<void>
  /** toggle เสร็จ/ไม่เสร็จ */
  toggleComplete: (id: string) => Promise<void>
  /** แก้ไขงาน (partial update) */
  updateTodo: (
    id: string,
    updates: Partial<Omit<Todo, "id" | "userId" | "createdAt">>,
  ) => Promise<void>
  /** +1 pomodoroCount ของงานนั้น */
  incrementPomodoro: (id: string) => Promise<void>
  /** ดึง settings ของ user (ถ้ายังไม่มี row → สร้าง default) — เรียกตอน login เสร็จ */
  fetchSettings: () => Promise<void>
  /** ล้าง todos + settings ในหน่วยความจำ (เรียกตอน logout) */
  clearTodos: () => void
  /** เคลียร์ error (เช่นปิด toast) */
  clearError: () => void
  /** อัพเดท filter (ยังเก็บ localStorage — ไม่ใช่ข้อมูลรายคน) */
  setFilter: (updates: Partial<TodoFilter>) => void
  /** อัพเดท settings (partial) → update ตาราง user_settings */
  updateSettings: (updates: Partial<Settings>) => Promise<void>
}

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      todos: [],
      filter: initialFilter,
      settings: DEFAULT_SETTINGS,
      loading: false,
      settingsLoading: false,
      error: null,

      fetchTodos: async () => {
        set({ loading: true, error: null })
        const { data, error } = await supabase
          .from("todos")
          .select("*")
          .order("created_at", { ascending: false })
        if (error) {
          set({ loading: false, error: `โหลดงานไม่สำเร็จ: ${error.message}` })
          return
        }
        set({ todos: (data as TodoRow[]).map(rowToTodo), loading: false })
      },

      addTodo: async (input) => {
        set({ error: null })
        // ไม่ส่ง user_id — DB ใส่จาก auth.uid() ให้เอง (ปลอดภัย)
        const { data, error } = await supabase
          .from("todos")
          .insert({
            title: input.title.trim(),
            category: input.category,
            priority: input.priority,
            tags: input.tags,
            pomodoro_target: input.pomodoroTarget ?? DEFAULT_POMODORO_TARGET,
          })
          .select()
          .single()
        if (error) {
          set({ error: `เพิ่มงานไม่สำเร็จ: ${error.message}` })
          return
        }
        set((s) => ({ todos: [rowToTodo(data as TodoRow), ...s.todos] }))
      },

      removeTodo: async (id) => {
        const prev = get().todos
        // optimistic: เอาออกจาก UI ก่อน แล้วค่อย sync DB
        set((s) => ({ todos: s.todos.filter((t) => t.id !== id), error: null }))
        const { error } = await supabase.from("todos").delete().eq("id", id)
        if (error) set({ todos: prev, error: `ลบงานไม่สำเร็จ: ${error.message}` })
      },

      toggleComplete: async (id) => {
        const prev = get().todos
        const todo = prev.find((t) => t.id === id)
        if (!todo) return
        const completed = !todo.completed
        set((s) => ({
          todos: s.todos.map((t) => (t.id === id ? { ...t, completed } : t)),
          error: null,
        }))
        const { error } = await supabase
          .from("todos")
          .update({ completed })
          .eq("id", id)
        if (error) set({ todos: prev, error: `อัปเดตไม่สำเร็จ: ${error.message}` })
      },

      updateTodo: async (id, updates) => {
        const prev = get().todos
        set((s) => ({
          todos: s.todos.map((t) => (t.id === id ? { ...t, ...updates } : t)),
          error: null,
        }))
        // map camelCase → snake_case เฉพาะ field ที่ส่งมา
        const payload: Record<string, unknown> = {}
        if (updates.title !== undefined) payload.title = updates.title
        if (updates.category !== undefined) payload.category = updates.category
        if (updates.priority !== undefined) payload.priority = updates.priority
        if (updates.tags !== undefined) payload.tags = updates.tags
        if (updates.completed !== undefined) payload.completed = updates.completed
        if (updates.pomodoroCount !== undefined)
          payload.pomodoro_count = updates.pomodoroCount
        if (updates.pomodoroTarget !== undefined)
          payload.pomodoro_target = updates.pomodoroTarget
        const { error } = await supabase.from("todos").update(payload).eq("id", id)
        if (error) set({ todos: prev, error: `แก้ไขไม่สำเร็จ: ${error.message}` })
      },

      incrementPomodoro: async (id) => {
        const prev = get().todos
        const todo = prev.find((t) => t.id === id)
        if (!todo) return
        const nextCount = todo.pomodoroCount + 1
        set((s) => ({
          todos: s.todos.map((t) =>
            t.id === id ? { ...t, pomodoroCount: nextCount } : t,
          ),
          error: null,
        }))
        const { error } = await supabase
          .from("todos")
          .update({ pomodoro_count: nextCount })
          .eq("id", id)
        if (error)
          set({ todos: prev, error: `บันทึก Pomodoro ไม่สำเร็จ: ${error.message}` })
      },

      fetchSettings: async () => {
        set({ settingsLoading: true, error: null })
        // RLS กรองให้เหลือเฉพาะ row ของ user เอง (มีได้แค่ 1 row ต่อ user)
        const { data, error } = await supabase
          .from("user_settings")
          .select("*")
          .maybeSingle()
        if (error) {
          set({
            settingsLoading: false,
            error: `โหลดการตั้งค่าไม่สำเร็จ: ${error.message}`,
          })
          return
        }
        if (data) {
          set({ settings: rowToSettings(data as SettingsRow), settingsLoading: false })
          return
        }
        // ยังไม่มี row → สร้าง default (user_id ใส่จาก auth.uid() ผ่าน DB default)
        const { data: created, error: insertError } = await supabase
          .from("user_settings")
          .insert({})
          .select()
          .single()
        if (insertError) {
          set({
            settingsLoading: false,
            error: `สร้างการตั้งค่าเริ่มต้นไม่สำเร็จ: ${insertError.message}`,
          })
          return
        }
        set({
          settings: rowToSettings(created as SettingsRow),
          settingsLoading: false,
        })
      },

      clearTodos: () =>
        set({ todos: [], settings: DEFAULT_SETTINGS, error: null }),

      clearError: () => set({ error: null }),

      setFilter: (updates) =>
        set((state) => ({ filter: { ...state.filter, ...updates } })),

      updateSettings: async (updates) => {
        const prev = get().settings
        // optimistic: อัปเดต UI ก่อน
        set((s) => ({ settings: { ...s.settings, ...updates }, error: null }))
        // RLS จำกัดให้แก้ได้เฉพาะ row ตัวเอง — update ทั้งตารางจึงโดนแค่ row เดียว
        const { error } = await supabase
          .from("user_settings")
          .update(settingsToRow(updates))
          .not("user_id", "is", null)
        if (error)
          set({ settings: prev, error: `บันทึกการตั้งค่าไม่สำเร็จ: ${error.message}` })
      },
    }),
    {
      name: STORAGE_KEY,
      // todos + settings อยู่ใน Supabase แล้ว — persist เฉพาะ filter (ไม่ใช่ข้อมูลรายคน)
      partialize: (state) => ({ filter: state.filter }),
      merge: (persisted, current) => {
        // เก็บแค่ filter จาก localStorage — todos/settings ตัวจริงมาจาก Supabase
        const p = (persisted ?? {}) as Partial<TodoState>
        return { ...current, filter: p.filter ?? current.filter }
      },
    },
  ),
)
