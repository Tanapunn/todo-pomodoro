import { AddTodoModal } from "@/components/AddTodoModal"
import { TodoItem } from "@/components/TodoItem"
import { useTodoStore } from "@/store/useTodoStore"

function App() {
  const todos = useTodoStore((s) => s.todos)

  return (
    <div className="bg-background text-foreground min-h-svh">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Focus — Todo & Pomodoro</h1>
          <p className="text-muted-foreground mt-1">
            Plan your day, run a Pomodoro, get it done.
          </p>
        </header>

        {todos.length === 0 ? (
          <p className="text-muted-foreground py-16 text-center">
            ยังไม่มีงาน เพิ่มงานแรกกันเถอะ
          </p>
        ) : (
          <div className="space-y-3">
            {todos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </div>
        )}
      </div>

      <AddTodoModal />
    </div>
  )
}

export default App
