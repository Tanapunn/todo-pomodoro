# Focus — Todo & Pomodoro

> Plan your day, run a Pomodoro, get it done.

แอปจัดการงาน (Todo) ที่ผูก **Pomodoro Timer** เข้ากับแต่ละงาน — แยก Category, จัดลำดับ Priority, ติด Tag, และมี countdown 25/5 นาทีพร้อมสถิติความคืบหน้า รองรับ **หลายผู้ใช้** ผ่าน Supabase (สมัคร/login ด้วย email + password, ข้อมูลแยกตาม user ด้วย Row Level Security, settings sync ทุกอุปกรณ์)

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
| State | Zustand (cache; `filter` → localStorage) |
| Backend | Supabase (Postgres + Auth + Row Level Security) |
| Utilities | date-fns, lucide-react |
| Timer | Web Audio API + Notification API |
| CI | GitHub Actions (lint + type-check + build) |
| Deploy | Vercel |

---

## 🚀 Getting Started

```bash
# ติดตั้ง dependencies
npm install

# ตั้งค่า environment (ก็อปจากตัวอย่างแล้วใส่ค่าจริงของ Supabase)
cp .env.example .env.local
# แก้ .env.local → ใส่ VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY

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

### Environment Variables

| ตัวแปร | จำเป็น | ค่า |
|--------|:------:|-----|
| `VITE_SUPABASE_URL` | ✅ | Project URL จาก Supabase → Settings → API |
| `VITE_SUPABASE_ANON_KEY` | ✅ | anon **public** key (ห้ามใช้ service_role/secret) |
| `VITE_DEV_MODE` | — | `true` = timer นับ 5 วินาทีแทน 25 นาที (ทดสอบ) |

> ใส่ค่าจริงใน `.env.local` เท่านั้น (gitignored) — ห้าม commit. `.env.example` เป็นแค่ตัวอย่าง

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

import repo เข้า [Vercel](https://vercel.com) — auto-detect Vite (build `vite build`, output `dist`) ทุก push ไป `main` จะ deploy อัตโนมัติ และ GitHub Actions จะรัน lint + type-check + build ให้

**ก่อน deploy ต้องตั้งค่า:**

1. **Vercel → Settings → Environment Variables** เพิ่ม `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`
2. **Supabase → Authentication → URL Configuration** เพิ่ม domain ของ Vercel ใน Site URL / Redirect URLs
3. Database schema อยู่ใน `supabase/migrations/` — push ด้วย Supabase CLI: `supabase db push`

---

_Vibecode assignment · built with Claude Code_
