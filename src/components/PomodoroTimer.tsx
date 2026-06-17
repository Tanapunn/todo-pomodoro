import { Coffee, Pause, Play, RotateCcw } from "lucide-react"
import { useTodoStore } from "@/store/useTodoStore"
import { usePomodoro } from "@/hooks/usePomodoro"
import { DEV_MODE, formatTime } from "@/lib/pomodoro"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const SIZE = 256
const RADIUS = 110
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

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
  const incrementPomodoro = useTodoStore((s) => s.incrementPomodoro)
  const timer = usePomodoro(() => incrementPomodoro(todoId))

  if (!todo) return null

  const isBreak = timer.mode === "break"
  const dashOffset = CIRCUMFERENCE * (1 - timer.progress)

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-center break-words">{todo.title}</DialogTitle>
        <DialogDescription className="text-center">
          {isBreak ? "ช่วงพัก ☕" : "ช่วงโฟกัส 🍅"} · เซสชัน {todo.pomodoroCount}/
          {todo.pomodoroTarget}
          {DEV_MODE && " · DEV"}
        </DialogDescription>
      </DialogHeader>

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
              style={{
                stroke: isBreak ? "#639922" : "#E24B4A",
                transition: "stroke-dashoffset 1s linear",
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold tabular-nums">
              {formatTime(timer.secondsLeft)}
            </span>
            <span className="text-muted-foreground mt-1 text-sm">
              {isBreak ? "พักผ่อน" : "โฟกัส"}
            </span>
          </div>
        </div>

        {timer.pendingBreak ? (
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm font-medium">เยี่ยม! 🎉 พัก 5 นาทีไหม?</p>
            <div className="flex gap-2">
              <Button onClick={timer.acceptBreak}>
                <Coffee className="size-4" /> เริ่มพัก
              </Button>
              <Button variant="outline" onClick={timer.skipBreak}>
                ข้าม
              </Button>
            </div>
          </div>
        ) : (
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
          </div>
        )}
      </div>
    </>
  )
}
