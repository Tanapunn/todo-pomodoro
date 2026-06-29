import { useMemo } from "react"
import { ClipboardList, Loader2, SearchX } from "lucide-react"
import type { Todo } from "@/types/todo"
import { useTodoStore } from "@/store/useTodoStore"
import { filterTodos } from "@/store/selectors"
import { FilterBar } from "@/components/FilterBar"
import { TodoItem } from "@/components/TodoItem"

interface TodoListProps {
  onStartPomodoro?: (todo: Todo) => void
  onEdit?: (todo: Todo) => void
}

function EmptyState({
  icon,
  text,
}: {
  icon: React.ReactNode
  text: string
}) {
  return (
    <div className="text-muted-foreground flex flex-col items-center gap-3 py-16 text-center">
      {icon}
      <p>{text}</p>
    </div>
  )
}

export function TodoList({ onStartPomodoro, onEdit }: TodoListProps) {
  const todos = useTodoStore((s) => s.todos)
  const filter = useTodoStore((s) => s.filter)
  const loading = useTodoStore((s) => s.loading)
  const visible = useMemo(() => filterTodos(todos, filter), [todos, filter])

  return (
    <div className="space-y-4">
      <FilterBar />

      {loading && todos.length === 0 ? (
        <div className="text-muted-foreground flex justify-center py-16">
          <Loader2 className="size-6 animate-spin" />
        </div>
      ) : todos.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-10 opacity-40" />}
          text="ยังไม่มีงาน เพิ่มงานแรกกันเถอะ"
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<SearchX className="size-10 opacity-40" />}
          text="ไม่พบงานที่ตรงกับตัวกรอง"
        />
      ) : (
        <div className="space-y-3">
          {visible.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onStartPomodoro={onStartPomodoro}
              onEdit={onEdit}
            />
          ))}
        </div>
      )}
    </div>
  )
}
