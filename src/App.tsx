import { useEffect, useState } from "react"
import { HelpCircle, Loader2, LogOut, Plus, Settings as SettingsIcon, X } from "lucide-react"
import type { Todo } from "@/types/todo"
import { AddTodoModal } from "@/components/AddTodoModal"
import { AuthPage } from "@/components/AuthPage"
import { HelpModal } from "@/components/HelpModal"
import { PomodoroTimer } from "@/components/PomodoroTimer"
import { SettingsModal } from "@/components/SettingsModal"
import { StatsPanel } from "@/components/StatsPanel"
import { ThemeToggle } from "@/components/ThemeToggle"
import { TodoList } from "@/components/TodoList"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { useTodoStore } from "@/store/useTodoStore"

function App() {
  const { session, loading } = useAuth()
  const userId = session?.user?.id

  // โหลดงาน + settings ของ user เมื่อ login / ล้างทิ้งเมื่อ logout
  useEffect(() => {
    if (userId) {
      useTodoStore.getState().fetchTodos()
      useTodoStore.getState().fetchSettings()
    } else {
      useTodoStore.getState().clearTodos()
    }
  }, [userId])

  // รอผล session ครั้งแรก — กัน flash หน้า login ตอนรีเฟรชทั้งที่ login อยู่
  if (loading) {
    return (
      <div className="bg-background text-foreground flex min-h-svh items-center justify-center">
        <Loader2 className="text-muted-foreground size-6 animate-spin" />
      </div>
    )
  }

  if (!session) return <AuthPage />

  return <TodoApp />
}

function TodoApp() {
  const { user, signOut } = useAuth()
  const error = useTodoStore((s) => s.error)
  const clearError = useTodoStore((s) => s.clearError)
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
          <div className="text-muted-foreground mt-3 flex items-center justify-center gap-2 text-xs">
            <span className="truncate">{user?.email}</span>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => void signOut()}
              aria-label="ออกจากระบบ"
            >
              <LogOut className="size-3" />
              ออกจากระบบ
            </Button>
          </div>
        </header>

        <StatsPanel />
        <TodoList
          onStartPomodoro={(todo) => setPomodoroTodoId(todo.id)}
          onEdit={(todo) => setForm({ open: true, editing: todo })}
        />
      </div>

      {/* error toast (มุมล่างซ้าย) */}
      {error && (
        <div
          role="alert"
          className="bg-destructive text-white fixed bottom-6 left-6 z-50 flex max-w-sm items-start gap-2 rounded-lg px-4 py-3 text-sm shadow-lg"
        >
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={clearError}
            aria-label="ปิด"
            className="shrink-0 opacity-80 hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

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
