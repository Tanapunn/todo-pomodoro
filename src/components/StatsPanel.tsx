import { useMemo } from "react"
import { CheckCircle2, ListTodo, TrendingUp } from "lucide-react"
import { useTodoStore } from "@/store/useTodoStore"
import { computeStats } from "@/store/selectors"

export function StatsPanel() {
  const todos = useTodoStore((s) => s.todos)
  const stats = useMemo(() => computeStats(todos), [todos])

  return (
    <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <MetricCard
        icon={<ListTodo className="size-4" />}
        label="งานทั้งหมด"
        value={stats.total}
      />
      <MetricCard
        icon={<CheckCircle2 className="size-4" />}
        label="เสร็จแล้ว"
        value={stats.completed}
      />
      <MetricCard
        icon={<span aria-hidden>🍅</span>}
        label="Pomodoro รวม"
        value={stats.totalPomodoros}
      />
      <MetricCard
        icon={<TrendingUp className="size-4" />}
        label="ความคืบหน้า"
        value={`${stats.progress}%`}
      >
        <div
          className="bg-muted mt-2 h-1.5 w-full overflow-hidden rounded-full"
          role="progressbar"
          aria-valuenow={stats.progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="bg-primary h-full rounded-full transition-[width] duration-500"
            style={{ width: `${stats.progress}%` }}
          />
        </div>
      </MetricCard>
    </div>
  )
}

function MetricCard({
  icon,
  label,
  value,
  children,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  children?: React.ReactNode
}) {
  return (
    <div className="bg-card rounded-xl border p-4 shadow-sm">
      <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{value}</div>
      {children}
    </div>
  )
}
