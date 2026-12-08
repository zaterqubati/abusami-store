-- ===== قاعدة بيانات زاد ZAAD =====
-- انسخ هذا الملف كاملاً والصقه في Supabase → SQL Editor → New query → Run

create extension if not exists pgcrypto;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort int default 0,
  created_at timestamptz default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  price numeric not null default 0,
  old_price numeric,
  stock int,
  category_id uuid references categories(id) on delete set null,
  image_url text default '',
  featured boolean default false,
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_no text,
  customer_name text not null,
  phone text not null,
  address text,
  notes text,
  items jsonb not null default '[]',
  subtotal numeric default 0,
  delivery_fee numeric default 0,
  total numeric default 0,
  status text default 'new',
  created_at timestamptz default now()
);

create table if not exists settings (
  id int primary key default 1 check (id = 1),
  store_name text default 'زاد ZAAD',
  whatsapp text default '967775290084',
  phone text default '',
  address text default 'المنصورة - كابوتا - شارع التسعين',
  delivery_fee numeric default 0,
  currency text default 'ر.ي',
  announcement text default 'توصيل لجميع أحياء المدينة — اطلب الآن وادفع عند الاستلام'
);
alter table settings add column if not exists extra jsonb default '{}'::jsonb;
insert into settings (id) values (1) on conflict do nothing;
update settings set whatsapp = '967775290084', address = 'المنصورة - كابوتا - شارع التسعين' where id = 1 and coalesce(whatsapp,'') = '';

-- أقسام مبدئية (تقدر تعدلها من لوحة التحكم)
insert into categories (name, sort)
select * from (values ('أدوات كتابية',0),('دفاتر وكراسات',1),('كتب وقصص',2),('حقائب مدرسية',3),('رسم وفنون',4),('مستلزمات المكاتب',5),('آلات حاسبة',6)) v
where not exists (select 1 from categories);

-- ===== الحماية: الزبون يقرأ فقط ويرسل طلب، والإدارة فقط (البريد المسجل في admins) تتحكم =====
create table if not exists admins (email text primary key);
alter table admins enable row level security;
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

alter table categories enable row level security;
alter table products   enable row level security;
alter table orders     enable row level security;
alter table settings   enable row level security;

drop policy if exists "read categories" on categories;
drop policy if exists "admin categories" on categories;
create policy "read categories"  on categories for select using (true);
create policy "admin categories" on categories for all to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "read products" on products;
drop policy if exists "admin products" on products;
create policy "read products"  on products for select using (active = true);
create policy "admin products" on products for all to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "customers place orders" on orders;
drop policy if exists "admin orders" on orders;
create policy "customers place orders" on orders for insert to anon, authenticated with check (status = 'new');
create policy "admin orders" on orders for all to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "read settings" on settings;
drop policy if exists "admin settings" on settings;
create policy "read settings"  on settings for select using (true);
create policy "admin settings" on settings for all to authenticated using (is_admin()) with check (is_admin());

-- ===== مخزن صور المنتجات =====
insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do nothing;

drop policy if exists "admin upload images" on storage.objects;
drop policy if exists "admin update images" on storage.objects;
drop policy if exists "admin delete images" on storage.objects;
create policy "admin upload images" on storage.objects for insert to authenticated with check (bucket_id = 'products' and is_admin());
create policy "admin update images" on storage.objects for update to authenticated using (bucket_id = 'products' and is_admin());
create policy "admin delete images" on storage.objects for delete to authenticated using (bucket_id = 'products' and is_admin());
