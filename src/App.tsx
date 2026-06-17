import { TodoItem } from "@/components/TodoItem"
import type { Todo } from "@/types/todo"

// Step 3: hardcode ตัวอย่างเพื่อดูหน้าตา card — จะถูกแทนด้วย store + TodoList ใน Step 5
const SAMPLE_TODOS: Todo[] = [
  {
    id: "sample-1",
    title: "เขียนสไลด์นำเสนอโปรเจกต์ Big Data",
    category: "work",
    priority: "high",
    tags: ["urgent", "deck"],
    completed: false,
    pomodoroCount: 2,
    pomodoroTarget: 4,
    createdAt: "2026-06-15T09:00:00.000Z",
  },
  {
    id: "sample-2",
    title: "อ่านบทที่ 4 เรื่อง Spark MLlib",
    category: "study",
    priority: "medium",
    tags: ["reading"],
    completed: false,
    pomodoroCount: 1,
    pomodoroTarget: 3,
    createdAt: "2026-06-16T13:30:00.000Z",
  },
  {
    id: "sample-3",
    title: "ออกกำลังกาย 30 นาที",
    category: "personal",
    priority: "low",
    tags: [],
    completed: true,
    pomodoroCount: 0,
    pomodoroTarget: 1,
    createdAt: "2026-06-17T07:00:00.000Z",
  },
]

function App() {
  return (
    <div className="bg-background text-foreground min-h-svh">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Focus — Todo & Pomodoro</h1>
          <p className="text-muted-foreground mt-1">
            Plan your day, run a Pomodoro, get it done.
          </p>
        </header>

        <div className="space-y-3">
          {SAMPLE_TODOS.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default App
