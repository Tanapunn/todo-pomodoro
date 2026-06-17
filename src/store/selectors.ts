import type { Priority, Todo, TodoFilter } from "@/types/todo"

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

/** เรียงงานตาม sortBy (ไม่ mutate ของเดิม) */
export function sortTodos(todos: Todo[], sortBy: TodoFilter["sortBy"]): Todo[] {
  const copy = [...todos]
  switch (sortBy) {
    case "newest":
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    case "oldest":
      return copy.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    case "priority":
      return copy.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
  }
}

/** กรอง + เรียงงานตาม filter state (search ครอบทั้ง title และ tags) */
export function filterTodos(todos: Todo[], filter: TodoFilter): Todo[] {
  const search = filter.searchText.trim().toLowerCase()
  const result = todos.filter((t) => {
    if (filter.category !== "all" && t.category !== filter.category) return false
    if (filter.priority !== "all" && t.priority !== filter.priority) return false
    if (filter.hideCompleted && t.completed) return false
    if (
      search &&
      !t.title.toLowerCase().includes(search) &&
      !t.tags.some((tag) => tag.toLowerCase().includes(search))
    ) {
      return false
    }
    return true
  })
  return sortTodos(result, filter.sortBy)
}

export interface TodoStats {
  total: number
  completed: number
  totalPomodoros: number
  /** เปอร์เซ็นต์งานเสร็จ 0–100 */
  progress: number
}

/** สรุปสถิติสำหรับ StatsPanel */
export function computeStats(todos: Todo[]): TodoStats {
  const total = todos.length
  const completed = todos.filter((t) => t.completed).length
  const totalPomodoros = todos.reduce((sum, t) => sum + t.pomodoroCount, 0)
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100)
  return { total, completed, totalPomodoros, progress }
}
