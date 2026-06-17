# Focus — Todo & Pomodoro (Project Spec)

## Overview
ระบบ Advanced Todo List พร้อม Pomodoro Timer — โจทย์ vibecode assignment จากพี่เลี้ยง
เป้าหมาย: สร้างแอปจัดการงานที่แยก Category, จัดลำดับ Priority, ติด Tag และมี Pomodoro countdown 25/5 นาที ผูกกับแต่ละงาน

## Prototype Reference
- **Lovable prototype**: https://pomo-list-buddy.lovable.app
- **App name**: "Focus — Todo & Pomodoro"
- **Tagline**: "Plan your day, run a Pomodoro, get it done."
- **Style direction**: minimal, centered layout, clean white background, stats row ใต้ header
- ใช้ prototype นี้เป็น visual reference แต่เพิ่ม features ให้ครบ spec ด้านล่าง:
  - เพิ่ม filter bar (search, category dropdown, priority dropdown, sort)
  - เพิ่ม tag chips บน task cards
  - เพิ่ม dark mode toggle
  - เพิ่ม progress % metric card (ตัวที่ 4)

## Tech Stack
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + shadcn/ui components
- **State**: Zustand with persist middleware (localStorage)
- **Utilities**: date-fns, crypto.randomUUID()
- **Deploy**: Vercel (auto-deploy from GitHub main branch)
- **CI**: GitHub Actions (lint + type-check + build)
- **No backend** — ทุกอย่างเก็บใน localStorage

## Data Model

```typescript
interface Todo {
  id: string                    // crypto.randomUUID()
  title: string
  category: 'work' | 'study' | 'personal' | string  // custom category ได้
  priority: 'high' | 'medium' | 'low'
  tags: string[]
  completed: boolean
  pomodoroCount: number         // sessions done
  pomodoroTarget: number        // target sessions (default: 4)
  createdAt: string             // ISO date string
}
```

## Features (ทั้งหมดที่ต้องมี)

### Todo CRUD
- เพิ่ม/ลบ/แก้ไข/mark complete
- Checkbox toggle completed (ขีดทับชื่อเมื่อ completed)
- ปุ่ม delete (icon ถังขยะ)

### Category + Priority + Tags
- Category: work / study / personal (หรือพิมพ์ custom)
- Priority: high (แดง) / medium (เหลือง) / low (เขียว) — color-coded badges
- Tags: multiple tags per task, แสดงเป็น chips, ลบได้

### Pomodoro Timer (ผูกกับแต่ละ task)
- กดปุ่ม start pomodoro จาก TodoItem card → เปิด modal countdown
- Countdown 25:00 → 0:00 แสดงเป็น circular progress (SVG circle + stroke-dashoffset)
- ปุ่ม Start / Pause / Reset
- เมื่อหมดเวลา: เล่นเสียง beep (Web Audio API) + browser notification
- พักอัตโนมัติ 5 นาที (ถามก่อน)
- เพิ่ม pomodoroCount +1 ใน store เมื่อครบ
- แสดง session count "2/4" บน card
- DEV_MODE: ตั้ง 5 วินาทีแทน 25 นาที ตอน test (ใช้ env variable)

### Filter & Sort
- Search box (ค้นหาชื่องาน)
- Dropdown filter: category (all / work / study / personal)
- Dropdown filter: priority (all / high / medium / low)
- Sort by: newest / oldest / priority
- Toggle: ซ่อนงานที่เสร็จแล้ว

### Stats Panel
- งานทั้งหมด (จำนวน)
- งานเสร็จแล้ว (จำนวน)
- Pomodoro รวม (ทุก task)
- ความคืบหน้า (% งานเสร็จ, progress bar)
- Grid: 4 columns desktop, 2 columns mobile

### UI/UX Requirements
- Responsive: phone (< 640px) / tablet (640-1024px) / laptop (1024px+)
- Dark mode toggle (system preference + manual toggle)
- Tailwind breakpoints: sm: md: lg:
- Phone: stack column เดียว, filter bar collapsible, ซ่อน tags
- FAB button (ปุ่ม + มุมขวาล่าง) เปิด AddTodoModal
- Animation: fade in/out เมื่อเพิ่ม/ลบ card, hover lift effect
- Empty state: "ยังไม่มีงาน เพิ่มงานแรกกันเถอะ"

## File Structure

```
todo-pomodoro/
├── src/
│   ├── components/
│   │   ├── TodoList.tsx          ← list + filter bar
│   │   ├── TodoItem.tsx          ← card + pomodoro button
│   │   ├── PomodoroTimer.tsx     ← countdown modal
│   │   ├── AddTodoModal.tsx      ← form: title/cat/pri/tags
│   │   └── StatsPanel.tsx        ← daily summary metrics
│   ├── store/
│   │   └── useTodoStore.ts       ← Zustand + localStorage persist
│   ├── types/
│   │   └── todo.ts               ← Todo interface, types
│   ├── App.tsx
│   └── main.tsx
├── .github/
│   └── workflows/
│       └── ci.yml                ← lint + type-check + build
├── CLAUDE.md                     ← this file
├── README.md
├── .gitignore
└── package.json
```

## Zustand Store Actions

```
addTodo(todo)              — เพิ่มงานใหม่
removeTodo(id)             — ลบงาน
toggleComplete(id)         — toggle เสร็จ/ไม่เสร็จ
updateTodo(id, updates)    — แก้ไขงาน (partial update)
incrementPomodoro(id)      — +1 pomodoroCount ของงานนั้น

State:
- todos: Todo[]
- filter: { category, priority, searchText, hideCompleted }
- setFilter(updates)       — อัพเดท filter
```

## Build Steps (ทำตามลำดับ)

### Step 1: Scaffold
- `npm create vite@latest todo-pomodoro -- --template react-ts`
- Install: tailwindcss, shadcn/ui, zustand, date-fns
- Setup .gitignore, init git, push GitHub
- Checkpoint: `npm run dev` → เห็นหน้า React ว่างๆ

### Step 2: Types + Store
- สร้าง src/types/todo.ts (Todo interface)
- สร้าง src/store/useTodoStore.ts (Zustand + persist)
- Checkpoint: ไม่มี error, DevTools → localStorage มี key

### Step 3: TodoItem Card
- Component แสดง: checkbox, title, priority badge, category, tags, pomodoro button, delete
- ใช้ shadcn Badge, Button, Checkbox
- Checkpoint: hardcode todo 1 ตัว → เห็น card สวยๆ

### Step 4: AddTodoModal
- shadcn Dialog + form fields
- Tag input: พิมพ์ + Enter เพิ่ม, chip ลบได้
- FAB button มุมขวาล่าง
- Checkpoint: กด + → modal → กรอก → submit → เห็น card ใหม่

### Step 5: TodoList + Filter bar
- Search, category dropdown, priority dropdown, sort, hide completed toggle
- Responsive: row บน desktop, collapsible บน mobile
- Empty state
- Checkpoint: เพิ่มหลายงาน → filter ทำงานถูกต้อง

### Step 6: PomodoroTimer
- Modal with circular countdown SVG
- Start/Pause/Reset controls
- Web Audio beep + notification on complete
- Break mode (5 min)
- DEV_MODE for testing (5 seconds)
- Checkpoint: start → countdown → beep → count +1

### Step 7: StatsPanel
- 4 metric cards (total, completed, pomodoros, progress %)
- Grid responsive
- Checkpoint: เพิ่ม/complete งาน → ตัวเลขอัพเดต real-time

### Step 8: Responsive + Dark mode
- Tailwind breakpoints sm: md: lg:
- Dark mode toggle + system preference
- Checkpoint: ย่อขยาย browser + toggle dark mode

### Step 9: CI + Deploy
- .github/workflows/ci.yml (Node 20, npm ci, lint, build)
- Connect Vercel → GitHub repo
- Checkpoint: push → Actions green → Vercel live

### Step 10: README + Ship
- README.md with features, tech stack, screenshot, demo link
- Push final commit
- ส่ง URL ให้พี่เลี้ยง

## Git Workflow
- Branch: main (production, Vercel auto-deploy)
- Feature branches: feat/todo-core, feat/pomodoro, feat/stats
- Conventional commits: feat: / fix: / chore:

## Development Notes
- ใช้ vibe coding ทั้งหมด (Claude Code / Cursor)
- ไม่มี backend — localStorage only
- shadcn/ui components: Dialog, Badge, Button, Checkbox, Input, Select
- Priority colors: high=#E24B4A medium=#EF9F27 low=#639922
