import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react"
import type { TimerMode } from "@/types/todo"
import { useTodoStore } from "@/store/useTodoStore"
import { usePomodoro } from "@/hooks/usePomodoro"
import { useDocumentTitle } from "@/hooks/useDocumentTitle"
import { DEV_MODE, MODE_COLOR, MODE_LABEL, formatTime } from "@/lib/pomodoro"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

const SIZE = 256
const RADIUS = 110
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const MODE_TABS: TimerMode[] = ["pomodoro", "shortBreak", "longBreak"]
const TAB_LABEL: Record<TimerMode, string> = {
  pomodoro: "Pomodoro",
  shortBreak: "Short Break",
  longBreak: "Long Break",
}

interface PomodoroTimerProps {
  todoId: string | null
  onClose: () => void
}

export function PomodoroTimer({ todoId, onClose }: PomodoroTimerProps) {
  return (
    <Dialog
      open={todoId !== null}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogContent className="sm:max-w-sm">
        {/* remount fresh ทุกครั้งที่เปิดงานใหม่ → timer reset */}
        {todoId && <PomodoroContent key={todoId} todoId={todoId} />}
      </DialogContent>
    </Dialog>
  )
}

function PomodoroContent({ todoId }: { todoId: string }) {
  const todo = useTodoStore((s) => s.todos.find((t) => t.id === todoId))
  const settings = useTodoStore((s) => s.settings)
  const incrementPomodoro = useTodoStore((s) => s.incrementPomodoro)
  const timer = usePomodoro(settings, () => incrementPomodoro(todoId))

  // tab title นับถอยหลังตอน timer เดิน
  useDocumentTitle(
    timer.isRunning,
    `${formatTime(timer.secondsLeft)} — ${MODE_LABEL[timer.mode]}`,
  )

  if (!todo) return null

  const dashOffset = CIRCUMFERENCE * (1 - timer.progress)
  const color = MODE_COLOR[timer.mode]
  const isFocus = timer.mode === "pomodoro"
  const bgEnabled = settings.backgroundSound !== null

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-center break-words">{todo.title}</DialogTitle>
        <DialogDescription className="text-center">
          เซสชัน {todo.pomodoroCount}/{todo.pomodoroTarget}
          {timer.completedPomodoros > 0 && ` · รอบนี้ +${timer.completedPomodoros}`}
          {DEV_MODE && " · DEV"}
        </DialogDescription>
      </DialogHeader>

      {/* Mode tabs */}
      <div className="bg-muted mx-auto flex gap-1 rounded-lg p-1 text-sm">
        {MODE_TABS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => timer.switchMode(m)}
            className={cn(
              "rounded-md px-3 py-1.5 font-medium transition-colors",
              timer.mode === m
                ? "bg-background shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
            style={timer.mode === m ? { color } : undefined}
          >
            {TAB_LABEL[m]}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-6 py-2">
        <div className="relative" style={{ width: SIZE, height: SIZE }}>
          <svg
            className="size-full -rotate-90"
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            aria-hidden
          >
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              strokeWidth={12}
              className="stroke-muted"
            />
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              style={{ stroke: color, transition: "stroke-dashoffset 1s linear" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold tabular-nums">
              {formatTime(timer.secondsLeft)}
            </span>
            <span className="text-muted-foreground mt-1 text-sm">
              {isFocus ? "โฟกัส 🍅" : "พักผ่อน ☕"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            className="w-28"
            onClick={timer.isRunning ? timer.pause : timer.start}
          >
            {timer.isRunning ? (
              <>
                <Pause className="size-4" /> หยุด
              </>
            ) : (
              <>
                <Play className="size-4" /> เริ่ม
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={timer.reset}
            aria-label="รีเซ็ต"
          >
            <RotateCcw className="size-4" />
          </Button>
          {bgEnabled && (
            <Button
              variant="outline"
              size="icon"
              onClick={timer.toggleBgMuted}
              aria-label={timer.bgMuted ? "เปิดเสียงพื้นหลัง" : "ปิดเสียงพื้นหลัง"}
              title="เสียงพื้นหลัง (ตั้งค่าใน Settings)"
            >
              {timer.bgMuted ? (
                <VolumeX className="size-4" />
              ) : (
                <Volume2 className="size-4" />
              )}
            </Button>
          )}
        </div>
      </div>
    </>
  )
}
