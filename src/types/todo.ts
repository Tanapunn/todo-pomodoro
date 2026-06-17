export type Priority = "high" | "medium" | "low"

export type DefaultCategory = "work" | "study" | "personal"

/** Built-in categories plus any custom string the user types. */
export type Category = DefaultCategory | (string & {})

export interface Todo {
  id: string // crypto.randomUUID()
  title: string
  category: Category
  priority: Priority
  tags: string[]
  completed: boolean
  pomodoroCount: number // sessions done
  pomodoroTarget: number // target sessions (default: 4)
  createdAt: string // ISO date string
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
