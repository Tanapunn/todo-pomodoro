import { useState } from "react"
import { HelpCircle, Plus, Settings as SettingsIcon } from "lucide-react"
import type { Todo } from "@/types/todo"
import { AddTodoModal } from "@/components/AddTodoModal"
import { HelpModal } from "@/components/HelpModal"
import { PomodoroTimer } from "@/components/PomodoroTimer"
import { SettingsModal } from "@/components/SettingsModal"
import { StatsPanel } from "@/components/StatsPanel"
import { ThemeToggle } from "@/components/ThemeToggle"
import { TodoList } from "@/components/TodoList"
import { Button } from "@/components/ui/button"

function App() {
  const [pomodoroTodoId, setPomodoroTodoId] = useState<string | null>(null)
  const [form, setForm] = useState<{ open: boolean; editing: Todo | null }>({
    open: false,
    editing: null,
  })
  const [helpOpen, setHelpOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="bg-background text-foreground min-h-svh">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <header className="relative mb-8 text-center">
          <div className="absolute top-0 right-0 flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setHelpOpen(true)}
              aria-label="วิธีใช้"
            >
              <HelpCircle className="size-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSettingsOpen(true)}
              aria-label="ตั้งค่า"
            >
              <SettingsIcon className="size-5" />
            </Button>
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
        <TodoList
          onStartPomodoro={(todo) => setPomodoroTodoId(todo.id)}
          onEdit={(todo) => setForm({ open: true, editing: todo })}
        />
      </div>

      {/* FAB เพิ่มงานใหม่ */}
      <Button
        size="icon"
        onClick={() => setForm({ open: true, editing: null })}
        className="fixed right-6 bottom-6 z-40 size-14 rounded-full shadow-lg transition-transform hover:scale-105"
        aria-label="เพิ่มงานใหม่"
      >
        <Plus className="size-6" />
      </Button>

      <AddTodoModal
        open={form.open}
        editing={form.editing}
        onOpenChange={(open) => setForm((f) => ({ ...f, open }))}
      />
      <HelpModal open={helpOpen} onOpenChange={setHelpOpen} />
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
      <PomodoroTimer todoId={pomodoroTodoId} onClose={() => setPomodoroTodoId(null)} />
    </div>
  )
}

export default App
