# Focus — Todo & Pomodoro

> Plan your day, run a Pomodoro, get it done.

แอปจัดการงาน (Todo) ที่ผูก **Pomodoro Timer** เข้ากับแต่ละงาน — แยก Category, จัดลำดับ Priority, ติด Tag, และมี countdown 25/5 นาทีพร้อมสถิติความคืบหน้า ทำงานทั้งหมดฝั่ง client (localStorage) ไม่มี backend

🔗 **Live demo:** _(เติม URL หลัง deploy Vercel)_

---

## ✨ Features

- **Todo CRUD** — เพิ่ม / ลบ / แก้ไข / ติ๊กเสร็จ (ขีดทับเมื่อ completed)
- **Category** — work / study / personal หรือพิมพ์หมวดหมู่เองได้
- **Priority** — high / medium / low แบบ color-coded badge
- **Tags** — หลายแท็กต่องาน, เพิ่มด้วย Enter, ลบเป็น chip ได้
- **Pomodoro Timer** — countdown วงกลม SVG, Start / Pause / Reset, เสียง beep (Web Audio) + browser notification เมื่อหมดเวลา, พัก 5 นาที (ถามก่อน), นับเซสชัน `2/4` ต่องาน
- **Filter & Sort** — ค้นหา, กรองตาม category/priority, เรียง ใหม่สุด/เก่าสุด/ความสำคัญ, สลับซ่อนงานที่เสร็จ
- **Stats Panel** — งานทั้งหมด / เสร็จแล้ว / Pomodoro รวม / ความคืบหน้า % (real-time)
- **Dark mode** — ตาม system preference + toggle เอง (ไม่ flash ตอนโหลด)
- **Responsive** — phone / tablet / laptop, filter bar collapsible บนมือถือ, FAB เพิ่มงาน

---

## 🛠 Tech Stack

| หมวด | เทคโนโลยี |
|------|-----------|
| Framework | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS v4 + shadcn/ui (Radix) |
| State | Zustand (persist → localStorage) |
| Utilities | date-fns, lucide-react |
| Timer | Web Audio API + Notification API |
| CI | GitHub Actions (lint + type-check + build) |
| Deploy | Vercel |

---

## 🚀 Getting Started

```bash
# ติดตั้ง dependencies
npm install

# รัน dev server (http://localhost:5173)
npm run dev

# build สำหรับ production
npm run build

# preview production build
npm run preview
```

### Scripts

| คำสั่ง | ทำอะไร |
|--------|--------|
| `npm run dev` | dev server พร้อม HMR |
| `npm run build` | type-check (`tsc -b`) + build |
| `npm run lint` | ESLint |
| `npm run type-check` | ตรวจ type อย่างเดียว |
| `npm run preview` | เสิร์ฟ build ที่ออกมา |

### DEV_MODE (ทดสอบ Pomodoro เร็ว)

ตั้งค่า env เพื่อให้ timer นับ **5 วินาที** แทน 25 นาที (ดู `.env.example`):

```bash
# .env
VITE_DEV_MODE=true
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── TodoList.tsx        # list + empty states
│   ├── TodoItem.tsx        # card + pomodoro/delete buttons
│   ├── FilterBar.tsx       # search / filter / sort / hide-completed
│   ├── AddTodoModal.tsx    # form + tag input + FAB
│   ├── PomodoroTimer.tsx   # circular countdown modal
│   ├── StatsPanel.tsx      # metric cards
│   ├── ThemeToggle.tsx     # dark mode toggle
│   └── ui/                 # shadcn/ui components
├── store/
│   ├── useTodoStore.ts     # Zustand store (persisted)
│   └── selectors.ts        # filterTodos / sortTodos / computeStats
├── hooks/
│   ├── usePomodoro.ts      # timer state machine (timestamp-based)
│   └── useTheme.ts         # light / dark / system
├── lib/
│   ├── pomodoro.ts         # durations, beep, notifications
│   └── utils.ts            # cn()
├── types/todo.ts           # Todo / Priority / Filter types
└── App.tsx
```

---

## 🧠 Data Model

```typescript
interface Todo {
  id: string                    // crypto.randomUUID()
  title: string
  category: 'work' | 'study' | 'personal' | string
  priority: 'high' | 'medium' | 'low'
  tags: string[]
  completed: boolean
  pomodoroCount: number         // sessions done
  pomodoroTarget: number        // target sessions (default: 4)
  createdAt: string             // ISO date string
}
```

ทุกอย่าง persist ใน `localStorage` (key: `focus-todo-store`) — รีเฟรชแล้วข้อมูลยังอยู่

---

## ☁️ Deploy

push ขึ้น GitHub แล้ว import repo เข้า [Vercel](https://vercel.com) — auto-detect Vite (build `vite build`, output `dist`) ทุก push ไป `main` จะ deploy อัตโนมัติ และ GitHub Actions จะรัน lint + type-check + build ให้

---

_Vibecode assignment · built with Claude Code_
