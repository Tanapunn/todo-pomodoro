# CLAUDE_UPDATE — Supabase Migration Plan

> อ่านไฟล์นี้คู่กับ CLAUDE.md — นี่คือ **เฟสต่อยอด** หลังจากแอปเวอร์ชัน localStorage เสร็จแล้ว
> เป้าหมาย: เปลี่ยนจากแอปคนเดียว (localStorage) → แอปหลายคน (database + login)

## What & Why

โจทย์ใหม่จากพี่เลี้ยง: **"รองรับหลายคน ต้องใช้ database และทุกคนเข้าใช้งานได้"**

แปลว่าต้องเพิ่ม 3 อย่างที่ของเดิมไม่มี:
1. **Authentication** — ระบบสมัคร/login (รู้ว่าใครเป็นใคร)
2. **Database จริงบน cloud** — ไม่ใช่ localStorage ในเครื่อง
3. **แยกข้อมูลรายคน** — งานของ user A ต้องไม่ปนกับ B (ความปลอดภัย, สำคัญสุด)

## Decisions (ตัดสินใจแล้ว — ห้ามเปลี่ยนเอง)

- **Backend/DB**: Supabase (Postgres + Auth + RLS ในที่เดียว)
- **Auth method**: Email + Password เท่านั้น (ยังไม่ทำ Google/OAuth)
- **Settings**: เก็บใน database (ตาราง user_settings) — sync ทุก device ไม่ใช่ localStorage
- **Framework เดิม**: React + Vite + Zustand + Tailwind + shadcn/ui — ไม่เปลี่ยน
- **ไม่ย้ายไป Next.js** — Supabase client SDK เรียกจาก React ตรงๆ ได้

## Architecture เปลี่ยนยังไง

```
เดิม (localStorage):
  Component → Zustand store → localStorage (เครื่องเดียว, sync ทันที)

ใหม่ (Supabase):
  Component → Zustand store (cache) → Supabase (cloud DB, async)
                                          ↑
                                    RLS กรอง user_id
```

- Zustand **ยังอยู่** แต่เปลี่ยนบทบาทเป็น cache ชั่วคราวของข้อมูลที่ดึงจาก DB
- ทุก action (add/remove/update) กลายเป็น **async** — ต้องมี loading + error state
- ข้อมูลตัวจริงถาวรอยู่ที่ Supabase ไม่ใช่ในเครื่อง

---

## Workflow: ใช้ Supabase CLI แทนการกดเว็บ

ใช้ Supabase CLI (`npx supabase`) สั่งจาก terminal ได้เลย — ไม่ต้องเปิด dashboard:

```
เดิม (กดบนเว็บ)              →   CLI (Claude Code ทำแทนได้)
─────────────────               ──────────────────────────
รัน SQL ใน SQL Editor       →   supabase db push
ดู schema / ตาราง           →   supabase db dump
จัดการ migrations           →   supabase migration new / push
link กับ remote project     →   supabase link --project-ref <id>
```

**Project ที่ link แล้ว:** ref `vnxjhncspyoobawchgpf` · region `ap-southeast-1`

## ขั้นตอนที่ผู้ใช้ (มนุษย์) ต้องทำเอง — เหลือแค่ 3 อย่าง

ที่เหลือเป็น credential / GUI ที่ Claude Code แตะไม่ได้:

1. **Access token** (ครั้งเดียว ก่อน link) — supabase.com → Account → Access Tokens →
   Generate New Token → ก็อปให้ Claude Code ตั้งเป็น env `SUPABASE_ACCESS_TOKEN`
   (อย่า commit / อย่าวางในไฟล์ที่ track)

2. **Database password** (ตอน `supabase link` / `db push`) — รหัสที่ตั้งตอนสร้าง project
   ใช้ต่อ Postgres ตรงเพื่อรัน migration — ส่งให้ Claude Code ผ่าน env `SUPABASE_DB_PASSWORD`
   หรือ Pun รันคำสั่ง link/push เองก็ได้ถ้าไม่อยากบอกรหัส

3. **ใส่ env ใน Vercel + กด deploy** (หลังเฟส 6) — Vercel ไม่มี CLI ที่สะดวกพอ

> ✅ สร้าง project + วาง URL/anon key ใน `.env.local` = **ทำเสร็จแล้ว** (เฟส 1 ผ่าน)
> **กฎเหล็ก**: ห้าม commit credential ใดๆ ขึ้น git — access token / db password ส่งผ่าน env เท่านั้น,
> `.env.local` ต้องอยู่ใน `.gitignore` เสมอ

---

## Execution Plan — ทำทีละเฟส หยุดรอ confirm ก่อนไปต่อ

### เฟส 1 — Setup Supabase client ✅ เสร็จแล้ว
- ~~ติดตั้ง `@supabase/supabase-js`~~ ✅ (v2.108.2)
- ~~สร้าง `src/lib/supabase.ts` จาก env `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`~~ ✅
- ~~สร้าง `.env.example` + เช็ค `.gitignore` ครอบ `.env.local`~~ ✅
- ~~`.env.local` มีค่าจริง + verify connection ผ่าน (HTTP 200, role=anon)~~ ✅

### เฟส 1.5 — Link Supabase CLI กับ remote project
- `npx supabase init` — สร้าง `supabase/` + `config.toml`
- ตั้ง env `SUPABASE_ACCESS_TOKEN` (Pun ให้ token) แทน `supabase login` (ไม่ต้องเปิด browser)
- `npx supabase link --project-ref vnxjhncspyoobawchgpf` (ต้องมี database password)
- **ถ้ายังไม่มี token/password → หยุดถาม Pun ก่อน** อย่าเดา

### เฟส 2 — Database schema + RLS (push ด้วย CLI)
- `npx supabase migration new init` → เขียน schema ด้านล่างลงไฟล์ที่ generate มา
- คอมเมนต์อธิบายภาษาไทยในไฟล์ SQL
- `npx supabase db push` — รัน migration ขึ้น remote (แทนการ paste ใน SQL Editor)
- verify ด้วย `npx supabase db dump --schema public` ว่าตาราง + RLS ขึ้นจริง
- **บททดสอบสำคัญ**: หลัง auth เสร็จ ให้สมัคร 2 account แล้วเช็คว่า account A มองไม่เห็นงานของ B → ถ้าเห็น = RLS พัง ห้าม deploy

### เฟส 3 — Authentication (email + password)
- `src/contexts/AuthContext.tsx` — เก็บ session, ฟัง `onAuthStateChange`, มี `signUp` / `signIn` / `signOut`
- `src/components/AuthPage.tsx` — login/signup tabs, email+password fields, error เป็นภาษาไทย (email ซ้ำ, password ผิด ฯลฯ), loading state
- แก้ `App.tsx` — gate ด้วย login state: ยังไม่ login → AuthPage, login แล้ว → แอป todo
- เพิ่มปุ่ม logout + แสดง email ที่ login อยู่ ที่ header
- ใช้ style เดิมให้เข้ากับแอป

### เฟส 4 — เปลี่ยน store ให้ต่อ Supabase
- แก้ `src/store/useTodoStore.ts`:
  - ลบ persist middleware (localStorage) เฉพาะส่วน todos
  - `fetchTodos()` — ดึง todos ของ user ที่ login (RLS กรอง user_id ให้เอง), เรียกตอน login เสร็จ
  - `addTodo` → insert, `removeTodo` → delete, `toggleComplete`/`updateTodo` → update, `incrementPomodoro` → update pomodoro_count
- ทุก action เป็น **async** — เพิ่ม `loading` + `error` state ใน store
- **ห้ามรับ user_id จาก client** — ให้ Supabase ใส่จาก `auth.uid()` (ผ่าน default ใน schema)
- error → เก็บ message ไว้แสดง toast
- ทำทีละ action อย่าแก้รวดเดียว

### เฟส 5 — ย้าย Settings ไป database
- ตอน login เสร็จ → fetch settings ของ user (ถ้ายังไม่มี row → สร้าง default)
- แก้ settings ใน SettingsModal → update ตาราง `user_settings`
- PomodoroTimer อ่านค่าเวลาจาก settings ใน store เหมือนเดิม
- loading state ตอน fetch settings ครั้งแรก

### เฟส 6 — Deploy
- เช็ค `git status` ว่า `.env.local` ไม่ถูก track + ไม่มี access token/db password หลุดในไฟล์ไหน
- อัปเดต `README.md` — เพิ่มส่วน setup (ต้องตั้ง env อะไรบ้าง)
- อัปเดต `CLAUDE.md` — เพิ่ม section Supabase architecture
- **จบเฟส → หยุด** บอกวิธี (Vercel ทำเองบนเว็บ):
  - ใส่ Environment Variables ใน Vercel (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
  - เช็ค Supabase Auth → เพิ่ม Vercel URL ใน allowed redirect URLs
    (สั่งผ่าน CLI: `npx supabase` ยังไม่รองรับ redirect URL config ได้ครบ → ทำบนเว็บง่ายกว่า)

---

## Database Schema + RLS (ต้นแบบ — เทียบกับที่ generate ออกมาว่าครบ)

รันใน Supabase SQL Editor:

```sql
-- ============================================
-- ตาราง todos: เก็บงานของผู้ใช้แต่ละคน
-- ============================================
create table todos (
  id uuid primary key default gen_random_uuid(),
  -- user_id ผูกกับ user ที่ login อยู่ — หัวใจของการแยกข้อมูลรายคน
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text,                              -- work / study / personal / custom
  priority text,                              -- high / medium / low
  tags text[] default '{}',                   -- array ของ tag
  completed boolean default false,
  pomodoro_count int default 0,               -- จำนวน session ที่ทำแล้ว
  pomodoro_target int default 4,              -- เป้าหมาย
  created_at timestamptz default now()
);

-- ใส่ user_id อัตโนมัติจาก user ที่ login (client ไม่ต้องส่งมา = ปลอดภัย)
alter table todos alter column user_id set default auth.uid();

-- index ให้ query ตาม user เร็วขึ้น
create index todos_user_id_idx on todos(user_id);

-- ============================================
-- ตาราง user_settings: ตั้งค่าของผู้ใช้แต่ละคน (1 row ต่อ 1 user)
-- ============================================
create table user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  focus_duration int default 25,              -- นาที
  short_break int default 5,
  long_break int default 15,
  long_break_interval int default 4,          -- long break ทุกกี่รอบ
  auto_start_break boolean default false,
  alarm_sound text default 'bell',
  background_sound text                        -- null = ปิด
);

-- ============================================
-- เปิด Row Level Security (RLS)
-- ถ้าไม่เปิด = ทุกคนเห็นข้อมูลทุกคน ข้อมูลรั่ว!
-- ============================================
alter table todos enable row level security;
alter table user_settings enable row level security;

-- ============================================
-- RLS Policies สำหรับ todos
-- หลักการ: user เข้าถึงได้เฉพาะ row ที่ user_id = ตัวเอง (auth.uid())
-- ============================================
create policy "ดูได้เฉพาะงานตัวเอง"
  on todos for select
  using (auth.uid() = user_id);

create policy "เพิ่มงานในชื่อตัวเองเท่านั้น"
  on todos for insert
  with check (auth.uid() = user_id);

create policy "แก้ได้เฉพาะงานตัวเอง"
  on todos for update
  using (auth.uid() = user_id);

create policy "ลบได้เฉพาะงานตัวเอง"
  on todos for delete
  using (auth.uid() = user_id);

-- ============================================
-- RLS Policies สำหรับ user_settings
-- ============================================
create policy "ดู settings ตัวเอง"
  on user_settings for select
  using (auth.uid() = user_id);

create policy "สร้าง settings ตัวเอง"
  on user_settings for insert
  with check (auth.uid() = user_id);

create policy "แก้ settings ตัวเอง"
  on user_settings for update
  using (auth.uid() = user_id);
```

---

## Data Model ฝั่ง TypeScript (อัปเดตจากเดิม)

```typescript
// Todo เพิ่ม userId, field ใน DB เป็น snake_case (map ตอน fetch)
interface Todo {
  id: string
  userId: string                // ใหม่ — ผูกกับ user (DB: user_id)
  title: string
  category: 'work' | 'study' | 'personal' | string
  priority: 'high' | 'medium' | 'low'
  tags: string[]
  completed: boolean
  pomodoroCount: number         // DB: pomodoro_count
  pomodoroTarget: number        // DB: pomodoro_target
  createdAt: string             // DB: created_at
}

interface Settings {
  focusDuration: number         // DB: focus_duration
  shortBreakDuration: number    // DB: short_break
  longBreakDuration: number     // DB: long_break
  longBreakInterval: number     // DB: long_break_interval
  autoStartBreak: boolean       // DB: auto_start_break
  alarmSound: string            // DB: alarm_sound
  backgroundSound: string | null // DB: background_sound
}
```

> **หมายเหตุ**: Postgres ใช้ snake_case, TypeScript ใช้ camelCase — ต้อง map ตอน fetch/insert
> (เขียน helper แปลง หรือใช้ Supabase generated types ก็ได้)

---

## Store ใหม่ (async) — โครงคร่าวๆ

```
State:
- todos: Todo[]
- settings: Settings | null
- loading: boolean
- error: string | null
- filter: { category, priority, searchText, hideCompleted }

Actions (async):
- fetchTodos()           — ดึงงานของ user (เรียกตอน login เสร็จ)
- addTodo(input)         — insert → update state
- removeTodo(id)         — delete → update state
- toggleComplete(id)     — update completed
- updateTodo(id, patch)  — update (ใช้กับ Edit Task)
- incrementPomodoro(id)  — update pomodoro_count
- fetchSettings()        — ดึง/สร้าง default settings
- updateSettings(patch)  — update user_settings
```

---

## ไฟล์ใหม่ที่จะเพิ่ม

```
src/
├── lib/
│   └── supabase.ts           ← Supabase client
├── contexts/
│   └── AuthContext.tsx       ← session + signUp/signIn/signOut
├── components/
│   └── AuthPage.tsx          ← login/signup
supabase/
├── config.toml              ← จาก `supabase init` (commit ได้ ไม่มี secret)
└── migrations/
    └── <timestamp>_init.sql ← schema + RLS (สร้างด้วย `supabase migration new`)
.env.local                    ← URL + key (gitignored, ใส่เอง)
.env.example                  ← ตัวอย่าง (commit ได้)
```

---

## กฎสำหรับ Claude Code

1. **ทำทีละเฟส** หยุดรอ confirm ก่อนไปเฟสถัดไป
2. **ห้าม commit credential** — เช็ค `.gitignore` ครอบ `.env.local` ก่อนเสมอ
3. **user_id ไม่รับจาก client** — ใส่จาก `auth.uid()` ผ่าน DB default
4. **เจอ error อธิบายก่อนแก้** — อย่าแก้เงียบๆ
5. ถึงจุดที่ต้องทำบนเว็บ (Supabase/Vercel) → **บอกผู้ใช้ทีละขั้นชัดๆ** แล้วหยุดรอ
6. **เตือนเรื่องทดสอบ RLS** — หลังเฟส 3 ให้ผู้ใช้สมัคร 2 account เช็คว่าข้อมูลแยกกันจริง
