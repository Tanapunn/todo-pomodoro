import { useState } from "react"
import { AddTodoModal } from "@/components/AddTodoModal"
import { PomodoroTimer } from "@/components/PomodoroTimer"
import { StatsPanel } from "@/components/StatsPanel"
import { TodoList } from "@/components/TodoList"

function App() {
  const [pomodoroTodoId, setPomodoroTodoId] = useState<string | null>(null)

  return (
    <div className="bg-background text-foreground min-h-svh">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Focus — Todo & Pomodoro</h1>
          <p className="text-muted-foreground mt-1">
            Plan your day, run a Pomodoro, get it done.
          </p>
        </header>

        <StatsPanel />
        <TodoList onStartPomodoro={(todo) => setPomodoroTodoId(todo.id)} />
      </div>

      <AddTodoModal />
      <PomodoroTimer todoId={pomodoroTodoId} onClose={() => setPomodoroTodoId(null)} />
    </div>
  )
}

export default App
