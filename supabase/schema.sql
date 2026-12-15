-- =====================================================================
-- Skema database web umroh. Jalankan sekali di Supabase:
-- SQL Editor > New query > tempel seluruh isi file ini > Run.
-- =====================================================================

-- ---------- Tabel ----------
create table if not exists public.settings (
  id           int primary key default 1 check (id = 1),
  brand_name   text not null default 'Travel Umroh',
  tagline      text not null default 'Penyelenggara perjalanan ibadah umrah',
  whatsapp     text not null default '',
  address      text not null default '',
  email        text not null default '',
  instagram    text not null default '',
  ppiu_number  text not null default '',
  hours        text not null default 'Senin sampai Sabtu, 08.00 sampai 17.00 WIB'
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.packages (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  name            text not null,
  tagline         text not null default '',
  price           bigint not null check (price > 0),
  duration_days   int not null default 9 check (duration_days > 0),
  departure_date  date not null,
  departure_city  text not null default 'Jakarta',
  airline         text not null default '',
  hotel_makkah    text not null default '',
  hotel_madinah   text not null default '',
  quota           int not null default 40 check (quota >= 0),
  seats_left      int not null default 40 check (seats_left >= 0 and seats_left <= quota),
  facilities      text[] not null default '{}',
  itinerary       text[] not null default '{}',
  image_url       text not null default '',
  is_featured     boolean not null default false,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now()
);

create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  name          text not null,
  variety       text not null default '',
  description   text not null default '',
  price_per_kg  bigint not null check (price_per_kg > 0),
  stock_kg      int not null default 0 check (stock_kg >= 0),
  image_url     text not null default '',
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

create table if not exists public.inquiries (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('package', 'product')),
  item_id     uuid,
  item_name   text not null,
  item_price  bigint not null default 0,
  name        text not null check (char_length(name) between 2 and 120),
  phone       text not null check (phone ~ '^[0-9]{10,15}$'),
  quantity    int not null default 1 check (quantity between 1 and 500),
  message     text not null default '' check (char_length(message) <= 4000),
  status      text not null default 'baru' check (status in ('baru','dihubungi','dp','lunas','berangkat','batal')),
  notes       text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists inquiries_created_idx on public.inquiries (created_at desc);

-- Daftar admin. Hanya akun yang ada di tabel ini yang boleh mengelola data.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- ---------- Fungsi ----------
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Keamanan (Row Level Security) ----------
alter table public.settings    enable row level security;
alter table public.packages    enable row level security;
alter table public.products    enable row level security;
alter table public.inquiries   enable row level security;
alter table public.admin_users enable row level security;

-- Pengunjung: boleh membaca pengaturan, paket aktif, dan kurma aktif.
drop policy if exists "settings dibaca publik" on public.settings;
create policy "settings dibaca publik" on public.settings for select using (true);
drop policy if exists "settings diubah admin" on public.settings;
create policy "settings diubah admin" on public.settings for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "paket dibaca publik" on public.packages;
create policy "paket dibaca publik" on public.packages for select using (is_active or public.is_admin());
drop policy if exists "paket dikelola admin" on public.packages;
create policy "paket dikelola admin" on public.packages for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "kurma dibaca publik" on public.products;
create policy "kurma dibaca publik" on public.products for select using (is_active or public.is_admin());
drop policy if exists "kurma dikelola admin" on public.products;
create policy "kurma dikelola admin" on public.products for all using (public.is_admin()) with check (public.is_admin());

-- Pemesanan: pengunjung hanya boleh MENAMBAH (status harus 'baru'), tidak boleh membaca.
drop policy if exists "pemesanan boleh ditambah publik" on public.inquiries;
create policy "pemesanan boleh ditambah publik" on public.inquiries
  for insert to anon, authenticated
  with check (status = 'baru' and notes = '');
drop policy if exists "pemesanan dikelola admin" on public.inquiries;
create policy "pemesanan dikelola admin" on public.inquiries for all using (public.is_admin()) with check (public.is_admin());

-- admin_users: admin hanya boleh melihat baris dirinya sendiri. Penambahan admin lewat SQL Editor.
drop policy if exists "admin melihat dirinya" on public.admin_users;
create policy "admin melihat dirinya" on public.admin_users for select using (user_id = auth.uid());
