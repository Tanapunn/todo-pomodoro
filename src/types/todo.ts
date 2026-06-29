export type Priority = "high" | "medium" | "low"

export type DefaultCategory = "work" | "study" | "personal"

/** Built-in categories plus any custom string the user types. */
export type Category = DefaultCategory | (string & {})

export interface Todo {
  id: string // uuid (gen_random_uuid ฝั่ง DB)
  userId: string // เจ้าของงาน (DB: user_id, ใส่จาก auth.uid())
  title: string
  category: Category
  priority: Priority
  tags: string[]
  completed: boolean
  pomodoroCount: number // sessions done
  pomodoroTarget: number // target sessions (default: 4)
  createdAt: string // ISO date string
}

/** โหมดของ Pomodoro timer (อ้างอิง Pomofocus) */
export type TimerMode = "pomodoro" | "shortBreak" | "longBreak"

/** เสียง alarm เมื่อหมดเวลา (synthesize ด้วย Web Audio — ไม่ต้องมีไฟล์) */
export type AlarmSound = "beep" | "digital" | "bell" | "chime"

/** เสียงพื้นหลังระหว่างโฟกัส (null = ปิด) */
export type BackgroundSound = "rain" | "white" | "brown"

export interface Settings {
  focusDuration: number // นาที, default 25
  shortBreakDuration: number // นาที, default 5
  longBreakDuration: number // นาที, default 15
  longBreakInterval: number // long break ทุกๆ กี่รอบ, default 4
  autoStartBreak: boolean // default false
  alarmSound: AlarmSound // เสียง alarm
  backgroundSound: BackgroundSound | null // null = ปิด
}

export const DEFAULT_SETTINGS: Settings = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  autoStartBreak: false,
  alarmSound: "beep",
  backgroundSound: null,
}

export type SortBy = "newest" | "oldest" | "priority"

export interface TodoFilter {
  category: Category | "all"
  priority: Priority | "all"
  searchText: string
  hideCompleted: boolean
  sortBy: SortBy
}

/** Fields supplied by the UI when creating a todo; the store fills the rest. */
export type NewTodoInput = Pick<Todo, "title" | "category" | "priority" | "tags"> &
  Partial<Pick<Todo, "pomodoroTarget">>

export const DEFAULT_CATEGORIES: DefaultCategory[] = ["work", "study", "personal"]

export const DEFAULT_POMODORO_TARGET = 4

/** Tailwind/badge colors per priority (from CLAUDE.md spec). */
export const PRIORITY_COLORS: Record<Priority, string> = {
  high: "#E24B4A",
  medium: "#EF9F27",
  low: "#639922",
}
