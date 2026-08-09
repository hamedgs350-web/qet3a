-- ============================================
-- قاعدة بيانات موقع "قِطعة"
-- شغّل هذا الملف كامل داخل Supabase → SQL Editor → New query → Run
-- ============================================

-- جدول المستخدمين
create table users (
  id uuid primary key default gen_random_uuid(),
  phone text unique not null,          -- مثال: 96899999999 (مع رمز الدولة، بدون +)
  password_hash text not null,
  created_at timestamptz default now()
);

-- جدول أكواد التحقق المؤقتة (لمرحلة "سجّل عبر واتساب")
create table verification_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null,                  -- الكود المؤقت اللي يرسله المستخدم بواتساب
  phone text,                          -- يتعبى لما تجينا الرسالة من واتساب
  verified boolean default false,
  created_at timestamptz default now(),
  expires_at timestamptz default (now() + interval '10 minutes')
);

-- جدول الماركات والموديلات (تدار من لوحة التحكم مستقبلاً)
create table car_brands (
  id serial primary key,
  name text not null,
  category text not null,              -- ياباني/كوري، أمريكي، أوروبي، صيني، كهربائي
  is_electric boolean default false
);

create table car_models (
  id serial primary key,
  brand_id int references car_brands(id) on delete cascade,
  name text not null
);

-- جدول التصنيفات (المناطق الثمانية)
create table zones (
  id serial primary key,
  key text unique not null,            -- بودي، ميكانيكا، الجير...
  label text not null,
  color text not null
);

-- جدول الإعلانات
create table listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references users(id) on delete cascade,
  title text not null,
  part_number text,
  price numeric not null,
  brand text not null,
  model text not null,
  year int not null,
  zone_key text references zones(key),
  condition text not null,             -- ممتازة / جيدة / تحتاج صيانة بسيطة
  city text not null,
  images text[] default '{}',          -- روابط الصور بعد رفعها لـ Supabase Storage
  views int default 0,
  status text default 'pending',       -- pending / approved / rejected
  created_at timestamptz default now(),
  expires_at timestamptz default (now() + interval '90 days')  -- حذف تلقائي بعد 3 أشهر
);

-- فهارس لتسريع البحث والفلترة
create index idx_listings_zone on listings(zone_key);
create index idx_listings_brand on listings(brand);
create index idx_listings_year on listings(year);
create index idx_listings_status on listings(status);

-- تعبئة المناطق الثمانية تلقائياً
insert into zones (key, label, color) values
  ('بودي', 'بودي / هيكل خارجي', '#F2B705'),
  ('ميكانيكا', 'مكينة وميكانيكا', '#E8541F'),
  ('الجير', 'الجير وناقل الحركة', '#8B6FB0'),
  ('رنجات', 'الرنجات والإطارات', '#8FA6B8'),
  ('كهرباء', 'الكهرباء والإلكترونيات', '#57A773'),
  ('فرامل', 'الفرامل والتعليق', '#B5473F'),
  ('داخلية', 'الداخلية والتكييف', '#C9A26D'),
  ('بطارية', 'البطارية والشحن', '#3FB6C9');
