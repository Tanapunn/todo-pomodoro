import { useState } from "react"
import { AddTodoModal } from "@/components/AddTodoModal"
import { PomodoroTimer } from "@/components/PomodoroTimer"
import { StatsPanel } from "@/components/StatsPanel"
import { ThemeToggle } from "@/components/ThemeToggle"
import { TodoList } from "@/components/TodoList"

function App() {
  const [pomodoroTodoId, setPomodoroTodoId] = useState<string | null>(null)

  return (
    <div className="bg-background text-foreground min-h-svh">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <header className="relative mb-8 text-center">
          <div className="absolute top-0 right-0">
            <ThemeToggle />
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Focus — Todo & Pomodoro
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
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
