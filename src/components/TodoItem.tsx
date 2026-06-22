import { Pencil, Play, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { PRIORITY_COLORS, type Todo } from "@/types/todo"
import { useTodoStore } from "@/store/useTodoStore"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

const PRIORITY_LABEL: Record<Todo["priority"], string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
}

interface TodoItemProps {
  todo: Todo
  /** เปิด Pomodoro modal สำหรับงานนี้ */
  onStartPomodoro?: (todo: Todo) => void
  /** เปิด modal แก้ไขงานนี้ */
  onEdit?: (todo: Todo) => void
}

export function TodoItem({ todo, onStartPomodoro, onEdit }: TodoItemProps) {
  const toggleComplete = useTodoStore((s) => s.toggleComplete)
  const removeTodo = useTodoStore((s) => s.removeTodo)
  const priorityColor = PRIORITY_COLORS[todo.priority]

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-xl border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md",
        todo.completed && "opacity-60",
      )}
    >
      <Checkbox
        checked={todo.completed}
        onCheckedChange={() => toggleComplete(todo.id)}
        className="mt-1 shrink-0"
        aria-label={`ทำเครื่องหมายว่าเสร็จ: ${todo.title}`}
      />

      <div className="min-w-0 flex-1 space-y-2">
        <p
          className={cn(
            "leading-snug font-medium break-words",
            todo.completed && "text-muted-foreground line-through",
          )}
        >
          {todo.title}
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge
            variant="outline"
            style={{ color: priorityColor, borderColor: priorityColor }}
            className="font-medium"
          >
            {PRIORITY_LABEL[todo.priority]}
          </Badge>
          <Badge variant="secondary" className="capitalize">
            {todo.category}
          </Badge>
          {todo.tags.map((tag) => (
            <span
              key={tag}
              className="bg-muted text-muted-foreground hidden rounded-full px-2 py-0.5 text-xs sm:inline-block"
            >
              #{tag}
            </span>
          ))}
        </div>

        <p className="text-muted-foreground flex items-center gap-2 text-xs">
          <span>🍅 {todo.pomodoroCount}/{todo.pomodoroTarget}</span>
          <span aria-hidden>·</span>
          <span>{format(new Date(todo.createdAt), "d MMM")}</span>
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={() => onStartPomodoro?.(todo)}
          aria-label="เริ่ม Pomodoro"
        >
          <Play className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground size-8"
          onClick={() => onEdit?.(todo)}
          aria-label="แก้ไขงาน"
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-destructive size-8"
          onClick={() => removeTodo(todo.id)}
          aria-label="ลบงาน"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
  )
}
