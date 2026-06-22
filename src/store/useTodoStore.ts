import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  DEFAULT_POMODORO_TARGET,
  DEFAULT_SETTINGS,
  type NewTodoInput,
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

interface TodoState {
  todos: Todo[]
  filter: TodoFilter
  settings: Settings

  /** เพิ่มงานใหม่ — store generate id, createdAt, defaults เอง */
  addTodo: (input: NewTodoInput) => void
  /** ลบงาน */
  removeTodo: (id: string) => void
  /** toggle เสร็จ/ไม่เสร็จ */
  toggleComplete: (id: string) => void
  /** แก้ไขงาน (partial update) */
  updateTodo: (id: string, updates: Partial<Omit<Todo, "id" | "createdAt">>) => void
  /** +1 pomodoroCount ของงานนั้น */
  incrementPomodoro: (id: string) => void
  /** อัพเดท filter */
  setFilter: (updates: Partial<TodoFilter>) => void
  /** อัพเดท settings (partial) */
  updateSettings: (updates: Partial<Settings>) => void
}

export const useTodoStore = create<TodoState>()(
  persist(
    (set) => ({
      todos: [],
      filter: initialFilter,
      settings: DEFAULT_SETTINGS,

      addTodo: (input) =>
        set((state) => ({
          todos: [
            {
              id: crypto.randomUUID(),
              title: input.title.trim(),
              category: input.category,
              priority: input.priority,
              tags: input.tags,
              completed: false,
              pomodoroCount: 0,
              pomodoroTarget: input.pomodoroTarget ?? DEFAULT_POMODORO_TARGET,
              createdAt: new Date().toISOString(),
            },
            ...state.todos,
          ],
        })),

      removeTodo: (id) =>
        set((state) => ({ todos: state.todos.filter((t) => t.id !== id) })),

      toggleComplete: (id) =>
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t,
          ),
        })),

      updateTodo: (id, updates) =>
        set((state) => ({
          todos: state.todos.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      incrementPomodoro: (id) =>
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, pomodoroCount: t.pomodoroCount + 1 } : t,
          ),
        })),

      setFilter: (updates) =>
        set((state) => ({ filter: { ...state.filter, ...updates } })),

      updateSettings: (updates) =>
        set((state) => ({ settings: { ...state.settings, ...updates } })),
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        todos: state.todos,
        filter: state.filter,
        settings: state.settings,
      }),
      // giữ default settings ครบ key แม้ persisted state เก่าจะไม่มี (เช่นอัปเกรดเวอร์ชัน)
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<TodoState>
        return {
          ...current,
          ...p,
          settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) },
        }
      },
    },
  ),
)
