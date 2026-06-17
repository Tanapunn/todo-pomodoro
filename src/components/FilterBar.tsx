import { useMemo, useState } from "react"
import { Search, SlidersHorizontal } from "lucide-react"
import { DEFAULT_CATEGORIES, type Priority, type SortBy } from "@/types/todo"
import { useTodoStore } from "@/store/useTodoStore"
import { Button } from "@/components/ui/button"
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
import { cn } from "@/lib/utils"

const PRIORITIES: Priority[] = ["high", "medium", "low"]

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: "newest", label: "ใหม่สุด" },
  { value: "oldest", label: "เก่าสุด" },
  { value: "priority", label: "ความสำคัญ" },
]

export function FilterBar() {
  const todos = useTodoStore((s) => s.todos)
  const filter = useTodoStore((s) => s.filter)
  const setFilter = useTodoStore((s) => s.setFilter)
  const [showFilters, setShowFilters] = useState(false)

  // built-in categories + ที่ผู้ใช้พิมพ์เองในงานปัจจุบัน
  const categories = useMemo(
    () => Array.from(new Set<string>([...DEFAULT_CATEGORIES, ...todos.map((t) => t.category)])),
    [todos],
  )

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            placeholder="ค้นหางาน…"
            value={filter.searchText}
            onChange={(e) => setFilter({ searchText: e.target.value })}
            className="pl-9"
          />
        </div>
        {/* mobile-only toggle ตัวกรอง */}
        <Button
          variant="outline"
          size="icon"
          className="shrink-0 sm:hidden"
          onClick={() => setShowFilters((v) => !v)}
          aria-label="สลับการแสดงตัวกรอง"
          aria-expanded={showFilters}
        >
          <SlidersHorizontal className="size-4" />
        </Button>
      </div>

      <div
        className={cn(
          "flex-col gap-3 sm:flex sm:flex-row sm:flex-wrap sm:items-center",
          showFilters ? "flex" : "hidden",
        )}
      >
        {/* Category */}
        <Select
          value={String(filter.category)}
          onValueChange={(v) => setFilter({ category: v })}
        >
          <SelectTrigger className="w-full capitalize sm:w-36" aria-label="กรองตามหมวดหมู่">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุกหมวดหมู่</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c} className="capitalize">
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Priority */}
        <Select
          value={String(filter.priority)}
          onValueChange={(v) => setFilter({ priority: v as Priority | "all" })}
        >
          <SelectTrigger className="w-full capitalize sm:w-32" aria-label="กรองตามความสำคัญ">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุกระดับ</SelectItem>
            {PRIORITIES.map((p) => (
              <SelectItem key={p} value={p} className="capitalize">
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Sort */}
        <Select
          value={filter.sortBy}
          onValueChange={(v) => setFilter({ sortBy: v as SortBy })}
        >
          <SelectTrigger className="w-full sm:w-36" aria-label="เรียงลำดับ">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Hide completed */}
        <div className="flex items-center gap-2 sm:ml-auto">
          <Switch
            id="hide-completed"
            checked={filter.hideCompleted}
            onCheckedChange={(checked) => setFilter({ hideCompleted: checked })}
          />
          <Label htmlFor="hide-completed" className="text-muted-foreground text-sm">
            ซ่อนงานที่เสร็จ
          </Label>
        </div>
      </div>
    </div>
  )
}
