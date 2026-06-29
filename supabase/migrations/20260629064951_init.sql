-- ============================================
-- ตาราง todos: เก็บงานของผู้ใช้แต่ละคน
-- ============================================
create table todos (
  id uuid primary key default gen_random_uuid(),
  -- user_id ผูกกับ user ที่ login อยู่ — หัวใจของการแยกข้อมูลรายคน
  -- default = auth.uid() → client ไม่ต้องส่ง user_id มาเอง (ปลอดภัย)
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  category text,                              -- work / study / personal / custom
  priority text,                              -- high / medium / low
  tags text[] default '{}',                   -- array ของ tag
  completed boolean default false,
  pomodoro_count int default 0,               -- จำนวน session ที่ทำแล้ว
  pomodoro_target int default 4,              -- เป้าหมาย
  created_at timestamptz default now()
);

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
