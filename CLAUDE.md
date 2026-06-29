# Focus — Todo & Pomodoro (Project Spec)

## Overview
ระบบ Advanced Todo List พร้อม Pomodoro Timer — โจทย์ vibecode assignment จากพี่เลี้ยง
เป้าหมาย: สร้างแอปจัดการงานที่แยก Category, จัดลำดับ Priority, ติด Tag และมี Pomodoro countdown ผูกกับแต่ละงาน พร้อม 3 โหมด (Pomodoro / Short Break / Long Break) ปรับค่าได้เอง

## Prototype Reference
- **Lovable prototype**: https://pomo-list-buddy.lovable.app
- **App name**: "Focus — Todo & Pomodoro"
- **Tagline**: "Plan your day, run a Pomodoro, get it done."
- **Style direction**: minimal, centered layout, clean white background, stats row ใต้ header
- ใช้ prototype นี้เป็น visual reference แต่เพิ่ม features ให้ครบ spec ด้านล่าง:
  - filter bar (search, category dropdown, priority dropdown, sort)
  - tag chips บน task cards
  - dark mode toggle
  - progress % metric card (ตัวที่ 4)
- **สำคัญ**: เก็บ layout/design ตาม Lovable prototype เดิมไว้ ไม่ทำ UX/UI overhaul (timer ยังเป็น modal กดจาก card เหมือนเดิม ไม่ทำ timer กลางจอ, ไม่เปลี่ยนสีพื้นหลังตาม mode)

## Additional Features (เพิ่มจาก reference Pomofocus + ที่ต้องการ)
อ้างอิง https://pomofocus.io/ — หยิบมาเฉพาะ 6 ข้อนี้:

1. **3 Mode tabs** — tab สลับ Pomodoro / Short Break / Long Break ใน PomodoroTimer modal, กดสลับเองได้ + auto สลับเมื่อหมดเวลา (long break ทุก N รอบตาม setting)
2. **Settings** — modal ปรับค่าเอง: focus duration, short/long break, long break interval, auto-start break, เลือก alarm sound + background sound — เก็บค่าใน localStorage
3. **Alarm + Background sound** — เสียง alarm หลายแบบเลือกได้เมื่อหมดเวลา + background sound ระหว่างโฟกัส (ฝนตก / white noise / brown noise) เปิด/ปิดได้
4. **Help icon** — ปุ่ม (?) มุมบนขวา เปิด modal อธิบาย Pomodoro คืออะไร + วิธีใช้แอป (อ่านจบใน 30 วินาที)
5. **Edit task** — ปุ่ม edit (icon ดินสอ) บน TodoItem card → เปิด modal เดียวกับ AddTodoModal แต่ pre-fill ข้อมูลเดิม → แก้ title/category/priority/tags/pomodoroTarget → save ผ่าน updateTodo()
6. **Tab title timer** — เมื่อ timer ทำงาน แสดงเวลาที่เหลือใน browser tab title (เช่น "24:35 — Focus") ผ่าน document.title อัปเดตทุกวินาที — reset กลับเป็นชื่อแอปเมื่อ timer หยุด/เสร็จ/ปิด modal

## Tech Stack
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + shadcn/ui (radix-ui) components
- **State**: Zustand — เป็น cache ของข้อมูลจาก Supabase (เฉพาะ `filter` ยัง persist ลง localStorage)
- **Backend**: Supabase (Postgres + Auth + Row Level Security)
- **Utilities**: date-fns
- **Sound**: Web Audio API — alarm + background sound แบบ synthesize (ไม่มีไฟล์เสียง binary ใน repo, ทำงานออฟไลน์)
- **Deploy**: Vercel (auto-deploy from GitHub main branch)
- **CI**: GitHub Actions (lint + type-check + build)

## Supabase Architecture (multi-user)
> รายละเอียดแผน migration เต็มอยู่ใน `CLAUDE_UPDATE.md`

```
Component → Zustand store (cache, async actions) → Supabase (Postgres + Auth)
                                                       ↑ RLS กรองด้วย auth.uid()
```

- **Auth**: email + password (`src/contexts/AuthContext.tsx` + `src/components/AuthPage.tsx`)
  - `App.tsx` gate: ยังไม่ login → `AuthPage`, login แล้ว → แอป todo
- **Client**: `src/lib/supabase.ts` สร้างจาก env `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`
- **Database**: 2 ตาราง `todos` + `user_settings` (schema + RLS ใน `supabase/migrations/`)
  - ทุกตารางเปิด RLS — user เข้าถึงได้เฉพาะ row ที่ `user_id = auth.uid()`
  - `user_id` ใส่จาก DB default `auth.uid()` — **client ไม่เคยส่ง user_id เอง**
- **Store** (`useTodoStore.ts`): action เป็น async (fetch/add/remove/toggle/update/incrementPomodoro
  + fetchSettings/updateSettings) มี `loading`/`settingsLoading`/`error`, optimistic update + rollback,
  map snake_case (DB) ↔ camelCase (TS) ผ่าน `rowToTodo` / `rowToSettings`
- **Settings**: เก็บใน DB (ตาราง `user_settings`) → sync ทุกอุปกรณ์ ไม่ใช่ localStorage แล้ว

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

type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak'
type AlarmSound = 'beep' | 'digital' | 'bell' | 'chime'
type BackgroundSound = 'rain' | 'white' | 'brown'

interface Settings {
  focusDuration: number         // minutes, default 25
  shortBreakDuration: number    // minutes, default 5
  longBreakDuration: number     // minutes, default 15
  longBreakInterval: number     // ทุกกี่รอบ, default 4
  autoStartBreak: boolean       // default false
  alarmSound: AlarmSound         // เสียง alarm
  backgroundSound: BackgroundSound | null // null = ปิด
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
- Countdown แสดงเป็น circular progress (SVG circle + stroke-dashoffset)
- **3 mode tabs**: Pomodoro / Short Break / Long Break — สลับเอง + auto
- Long break ทุกๆ N pomodoro รอบ (ตาม longBreakInterval)
- ปุ่ม Start / Pause / Reset
- เมื่อหมดเวลา: เล่นเสียง alarm (เลือกได้จาก settings) + browser notification + auto สลับโหมด (เริ่มพักอัตโนมัติถ้าเปิด autoStartBreak)
- **Background sound** ระหว่างโฟกัส (ฝน / white / brown noise) เลือกใน Settings, มีปุ่ม mute ชั่วคราวใน modal
- เพิ่ม pomodoroCount +1 ใน store เมื่อครบ Pomodoro mode
- แสดง session count "2/4" บน card
- **Tab title timer**: อัปเดต document.title ทุกวินาที (เช่น "24:35 — Focus") — reset เมื่อหยุด/เสร็จ
- เวลา focus/break ปรับได้จาก Settings (default: 25/5/15)
- DEV_MODE: ตั้งเวลา 5 วินาทีทุกโหมดตอน test (env `VITE_DEV_MODE=true`)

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

### Edit Task
- ปุ่ม edit (icon ดินสอ) บน TodoItem card
- เปิด modal เดียวกับ AddTodoModal แต่ pre-fill ข้อมูลเดิม (reuse component, prop `editing: Todo | null`)
- แก้ได้: title, category, priority, tags, pomodoroTarget
- กด save → updateTodo(id, updates)

### Help
- ปุ่ม (?) icon มุมบนขวา (ข้างปุ่ม settings + dark mode)
- เปิด modal อธิบาย: Pomodoro คืออะไร (โฟกัส 25 พัก 5 วนซ้ำ, ครบ 4 รอบพักยาว 15), วิธีใช้แอป — อ่านจบใน 30 วินาที

### Settings
- modal ปรับค่า เก็บใน localStorage ผ่าน updateSettings():
  - focus duration (default 25)
  - short break (default 5)
  - long break (default 15)
  - long break interval (default ทุก 4 รอบ)
  - auto-start break (on/off)
  - เลือก alarm sound (+ ปุ่มทดลองเสียง)
  - เลือก/ปิด background sound

### UI/UX Requirements
- Responsive: phone (< 640px) / tablet (640-1024px) / laptop (1024px+)
- Dark mode toggle (system preference + manual toggle)
- Tailwind breakpoints: sm: md: lg:
- Phone: stack column เดียว, filter bar collapsible, ซ่อน tags
- FAB button (ปุ่ม + มุมขวาล่าง) เปิด AddTodoModal
- Animation: hover lift effect บน card
- Empty state: "ยังไม่มีงาน เพิ่มงานแรกกันเถอะ"

## File Structure

```
todo-pomodoro/
├── src/
│   ├── components/
│   │   ├── TodoList.tsx          ← list + filter bar
│   │   ├── FilterBar.tsx         ← search + dropdowns + sort + hide completed
│   │   ├── TodoItem.tsx          ← card + pomodoro/edit/delete buttons
│   │   ├── PomodoroTimer.tsx     ← countdown modal + 3 mode tabs + tab title + bg mute
│   │   ├── AddTodoModal.tsx      ← form: title/cat/pri/tags (controlled, add | edit)
│   │   ├── StatsPanel.tsx        ← daily summary metrics
│   │   ├── HelpModal.tsx         ← อธิบาย Pomodoro + วิธีใช้
│   │   ├── SettingsModal.tsx     ← ปรับเวลา/เสียง
│   │   ├── ThemeToggle.tsx       ← dark mode toggle
│   │   └── ui/                   ← shadcn primitives (button, dialog, select, switch, …)
│   ├── store/
│   │   ├── useTodoStore.ts       ← Zustand + localStorage persist (todos + filter + settings)
│   │   └── selectors.ts          ← filter/sort helpers
│   ├── hooks/
│   │   ├── usePomodoro.ts        ← timer logic (3 modes, settings-driven, alarm/bg sound)
│   │   ├── useDocumentTitle.ts   ← อัพเดท tab title ตามเวลา timer
│   │   └── useTheme.ts           ← dark mode + system preference
│   ├── lib/
│   │   ├── pomodoro.ts           ← DEV_MODE, modeSeconds(), formatTime(), notify()
│   │   ├── sounds.ts             ← Web Audio: playAlarm() + start/stopBackground()
│   │   └── utils.ts              ← cn()
│   ├── types/
│   │   └── todo.ts               ← Todo, Settings, TimerMode, defaults, colors
│   ├── App.tsx
│   └── main.tsx
├── .github/workflows/ci.yml      ← lint + type-check + build
├── CLAUDE.md                     ← this file
├── README.md
└── package.json
```

> หมายเหตุ: เสียงทั้งหมด synthesize ด้วย Web Audio API (`lib/sounds.ts`) — ไม่มีโฟลเดอร์ `public/sounds/` หรือไฟล์เสียง binary ใน repo

## Zustand Store Actions

```
addTodo(input)             — เพิ่มงานใหม่ (store generate id/createdAt/defaults)
removeTodo(id)             — ลบงาน
toggleComplete(id)         — toggle เสร็จ/ไม่เสร็จ
updateTodo(id, updates)    — แก้ไขงาน (partial update) ← ใช้กับ Edit Task
incrementPomodoro(id)      — +1 pomodoroCount ของงานนั้น
setFilter(updates)         — อัพเดท filter
updateSettings(updates)    — อัพเดท settings (partial)

State:
- todos: Todo[]
- filter: { category, priority, searchText, hideCompleted, sortBy }
- settings: Settings
```

## Git Workflow
- Branch: main (production, Vercel auto-deploy)
- Feature branches: feat/todo-core, feat/pomodoro, feat/stats
- Conventional commits: feat: / fix: / chore:

## Development Notes
- ใช้ vibe coding ทั้งหมด (Claude Code / Cursor)
- ไม่มี backend — localStorage only
- shadcn/ui components: Dialog, Badge, Button, Checkbox, Input, Label, Select, Switch
- Priority colors: high=#E24B4A medium=#EF9F27 low=#639922
- Timer mode colors: pomodoro=#E24B4A shortBreak=#639922 longBreak=#3B82C4
```
