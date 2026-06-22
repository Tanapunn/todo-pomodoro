import { useState, type KeyboardEvent } from "react"
import { X } from "lucide-react"
import {
  DEFAULT_CATEGORIES,
  DEFAULT_POMODORO_TARGET,
  type Priority,
  type Todo,
} from "@/types/todo"
import { useTodoStore } from "@/store/useTodoStore"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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

const CUSTOM = "__custom__"

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
]

interface FormState {
  title: string
  categoryChoice: string
  customCategory: string
  priority: Priority
  tags: string[]
  tagDraft: string
  pomodoroTarget: string
}

/** สร้างค่าเริ่มต้นของฟอร์ม — จาก todo เดิม (edit) หรือว่างเปล่า (add) */
function initialForm(todo: Todo | null): FormState {
  if (!todo) {
    return {
      title: "",
      categoryChoice: "work",
      customCategory: "",
      priority: "medium",
      tags: [],
      tagDraft: "",
      pomodoroTarget: String(DEFAULT_POMODORO_TARGET),
    }
  }
  const isDefault = (DEFAULT_CATEGORIES as string[]).includes(todo.category)
  return {
    title: todo.title,
    categoryChoice: isDefault ? todo.category : CUSTOM,
    customCategory: isDefault ? "" : todo.category,
    priority: todo.priority,
    tags: [...todo.tags],
    tagDraft: "",
    pomodoroTarget: String(todo.pomodoroTarget),
  }
}

interface TodoFormModalProps {
  open: boolean
  /** todo ที่กำลังแก้ไข — null = โหมดเพิ่มงานใหม่ */
  editing: Todo | null
  onOpenChange: (open: boolean) => void
}

/** Modal ฟอร์มงาน ใช้ร่วมกันทั้งเพิ่มใหม่และแก้ไข (pre-fill เมื่อ editing) */
export function AddTodoModal({ open, editing, onOpenChange }: TodoFormModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* remount เมื่อสลับ add/edit หรือเปลี่ยน todo → ฟอร์ม reset/pre-fill ถูกต้อง */}
        {open && (
          <TodoForm
            key={editing?.id ?? "new"}
            editing={editing}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function TodoForm({
  editing,
  onDone,
}: {
  editing: Todo | null
  onDone: () => void
}) {
  const addTodo = useTodoStore((s) => s.addTodo)
  const updateTodo = useTodoStore((s) => s.updateTodo)
  const [form, setForm] = useState<FormState>(() => initialForm(editing))
  const isEdit = editing !== null

  const resolvedCategory =
    form.categoryChoice === CUSTOM ? form.customCategory.trim() : form.categoryChoice
  const canSubmit = form.title.trim().length > 0 && resolvedCategory.length > 0

  function addTag() {
    const tag = form.tagDraft.trim()
    if (!tag || form.tags.includes(tag)) {
      setForm((f) => ({ ...f, tagDraft: "" }))
      return
    }
    setForm((f) => ({ ...f, tags: [...f.tags, tag], tagDraft: "" }))
  }

  function handleTagKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      addTag()
    } else if (e.key === "Backspace" && form.tagDraft === "" && form.tags.length > 0) {
      setForm((f) => ({ ...f, tags: f.tags.slice(0, -1) }))
    }
  }

  function removeTag(tag: string) {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    const parsed = Number.parseInt(form.pomodoroTarget, 10)
    const target = Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_POMODORO_TARGET

    if (isEdit) {
      updateTodo(editing.id, {
        title: form.title.trim(),
        category: resolvedCategory,
        priority: form.priority,
        tags: form.tags,
        pomodoroTarget: target,
      })
    } else {
      addTodo({
        title: form.title,
        category: resolvedCategory,
        priority: form.priority,
        tags: form.tags,
        pomodoroTarget: target,
      })
    }
    onDone()
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{isEdit ? "แก้ไขงาน" : "เพิ่มงานใหม่"}</DialogTitle>
        <DialogDescription>
          {isEdit
            ? "ปรับรายละเอียดงาน แล้วบันทึก"
            : "กรอกรายละเอียดงาน แล้วเริ่ม Pomodoro ได้เลย"}
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-4">
        {/* Title */}
        <div className="grid gap-2">
          <Label htmlFor="title">ชื่องาน</Label>
          <Input
            id="title"
            autoFocus
            placeholder="เช่น เขียนรายงานสรุปผล"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Category */}
          <div className="grid gap-2">
            <Label>หมวดหมู่</Label>
            <Select
              value={form.categoryChoice}
              onValueChange={(v) => setForm((f) => ({ ...f, categoryChoice: v }))}
            >
              <SelectTrigger className="w-full capitalize">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEFAULT_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c} className="capitalize">
                    {c}
                  </SelectItem>
                ))}
                <SelectItem value={CUSTOM}>กำหนดเอง…</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Priority */}
          <div className="grid gap-2">
            <Label>ความสำคัญ</Label>
            <Select
              value={form.priority}
              onValueChange={(v) => setForm((f) => ({ ...f, priority: v as Priority }))}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITY_OPTIONS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Custom category input */}
        {form.categoryChoice === CUSTOM && (
          <div className="grid gap-2">
            <Label htmlFor="customCategory">ชื่อหมวดหมู่</Label>
            <Input
              id="customCategory"
              placeholder="เช่น health"
              value={form.customCategory}
              onChange={(e) =>
                setForm((f) => ({ ...f, customCategory: e.target.value }))
              }
            />
          </div>
        )}

        {/* Tags */}
        <div className="grid gap-2">
          <Label htmlFor="tags">แท็ก</Label>
          {form.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {form.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-secondary text-secondary-foreground inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-destructive"
                    aria-label={`ลบแท็ก ${tag}`}
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <Input
            id="tags"
            placeholder="พิมพ์แล้วกด Enter เพื่อเพิ่มแท็ก"
            value={form.tagDraft}
            onChange={(e) => setForm((f) => ({ ...f, tagDraft: e.target.value }))}
            onKeyDown={handleTagKeyDown}
            onBlur={addTag}
          />
        </div>

        {/* Pomodoro target */}
        <div className="grid gap-2">
          <Label htmlFor="target">เป้าหมาย Pomodoro (sessions)</Label>
          <Input
            id="target"
            type="number"
            min={1}
            max={20}
            value={form.pomodoroTarget}
            onChange={(e) => setForm((f) => ({ ...f, pomodoroTarget: e.target.value }))}
            className="w-24"
          />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          ยกเลิก
        </Button>
        <Button type="submit" disabled={!canSubmit}>
          {isEdit ? "บันทึก" : "เพิ่มงาน"}
        </Button>
      </DialogFooter>
    </form>
  )
}
