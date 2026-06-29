import { Loader2, Play } from "lucide-react"
import type { AlarmSound, BackgroundSound } from "@/types/todo"
import { useTodoStore } from "@/store/useTodoStore"
import { ALARM_OPTIONS, BACKGROUND_OPTIONS, playAlarm } from "@/lib/sounds"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

interface SettingsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const OFF = "off"

/** ปรับเวลา/interval/auto-start/เสียง — เก็บลง localStorage ผ่าน updateSettings */
export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const settings = useTodoStore((s) => s.settings)
  const updateSettings = useTodoStore((s) => s.updateSettings)
  const settingsLoading = useTodoStore((s) => s.settingsLoading)

  function numField(key: "focusDuration" | "shortBreakDuration" | "longBreakDuration" | "longBreakInterval", value: string) {
    const n = Number.parseInt(value, 10)
    if (Number.isFinite(n) && n > 0) updateSettings({ [key]: n })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>ตั้งค่า ⚙️</DialogTitle>
          <DialogDescription>
            ปรับเวลาและเสียง — บันทึกอัตโนมัติ (sync ทุกอุปกรณ์)
          </DialogDescription>
        </DialogHeader>

        {settingsLoading && (
          <div className="text-muted-foreground flex justify-center py-8">
            <Loader2 className="size-6 animate-spin" />
          </div>
        )}

        <div className="grid gap-5 py-2" hidden={settingsLoading}>
          {/* Durations */}
          <div className="grid grid-cols-3 gap-3">
            <DurationField
              label="โฟกัส (นาที)"
              value={settings.focusDuration}
              onChange={(v) => numField("focusDuration", v)}
            />
            <DurationField
              label="พักสั้น"
              value={settings.shortBreakDuration}
              onChange={(v) => numField("shortBreakDuration", v)}
            />
            <DurationField
              label="พักยาว"
              value={settings.longBreakDuration}
              onChange={(v) => numField("longBreakDuration", v)}
            />
          </div>

          {/* Long break interval */}
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="interval" className="leading-snug">
              พักยาวทุกๆ (รอบ)
            </Label>
            <Input
              id="interval"
              type="number"
              min={1}
              max={12}
              value={settings.longBreakInterval}
              onChange={(e) => numField("longBreakInterval", e.target.value)}
              className="w-20"
            />
          </div>

          {/* Auto-start break */}
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="autoBreak" className="leading-snug">
              เริ่มช่วงพักอัตโนมัติ
            </Label>
            <Switch
              id="autoBreak"
              checked={settings.autoStartBreak}
              onCheckedChange={(v) => updateSettings({ autoStartBreak: v })}
            />
          </div>

          {/* Alarm sound */}
          <div className="grid gap-2">
            <Label>เสียงแจ้งเตือนเมื่อหมดเวลา</Label>
            <div className="flex gap-2">
              <Select
                value={settings.alarmSound}
                onValueChange={(v) => updateSettings({ alarmSound: v as AlarmSound })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALARM_OPTIONS.map((a) => (
                    <SelectItem key={a.value} value={a.value}>
                      {a.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => playAlarm(settings.alarmSound)}
                aria-label="ทดลองเสียง"
              >
                <Play className="size-4" />
              </Button>
            </div>
          </div>

          {/* Background sound */}
          <div className="grid gap-2">
            <Label>เสียงพื้นหลังระหว่างโฟกัส</Label>
            <Select
              value={settings.backgroundSound ?? OFF}
              onValueChange={(v) =>
                updateSettings({
                  backgroundSound: v === OFF ? null : (v as BackgroundSound),
                })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BACKGROUND_OPTIONS.map((b) => (
                  <SelectItem key={b.value} value={b.value}>
                    {b.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function DurationField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: string) => void
}) {
  return (
    <div className="grid gap-2">
      <Label className="text-xs">{label}</Label>
      <Input
        type="number"
        min={1}
        max={120}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
