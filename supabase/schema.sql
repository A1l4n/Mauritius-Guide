-- Moris Guide (Supabase) schema + RLS policies
-- Apply in Supabase SQL Editor.
-- Notes:
-- - Uses uuid PKs everywhere.
-- - Public can read directory + photos + active deals.
-- - Authenticated users can manage their favorites.
-- - Business owners can manage their own businesses + photos.

-- Extensions
create extension if not exists "pgcrypto";

-- Profiles (optional but useful)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Businesses
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  type text not null,
  location text not null,
  description text not null default '',
  price_range text,
  contact text,
  website text,
  badge text,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists businesses_featured_idx on public.businesses(featured);
create index if not exists businesses_owner_idx on public.businesses(owner_id);

-- Photos (stored in Supabase Storage; path is the object path)
create table if not exists public.business_photos (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  storage_path text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists business_photos_business_idx on public.business_photos(business_id, sort_order);

-- Deals
create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  title text,
  offer text not null,
  when_text text,
  code text,
  category text,
  affiliate_code text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists deals_active_idx on public.deals(is_active);

-- Reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  rating int not null check (rating >= 1 and rating <= 5),
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists reviews_business_idx on public.reviews(business_id, created_at desc);

-- Favorites
create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, business_id)
);

create index if not exists favorites_user_idx on public.favorites(user_id, created_at desc);

-- Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists businesses_set_updated_at on public.businesses;
create trigger businesses_set_updated_at
before update on public.businesses
for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- RLS
alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.business_photos enable row level security;
alter table public.deals enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;

-- Profiles policies
drop policy if exists profiles_read_own on public.profiles;
create policy profiles_read_own on public.profiles
for select to authenticated
using (id = auth.uid());

drop policy if exists profiles_upsert_own on public.profiles;
create policy profiles_upsert_own on public.profiles
for insert to authenticated
with check (id = auth.uid());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- Businesses policies
drop policy if exists businesses_public_read on public.businesses;
create policy businesses_public_read on public.businesses
for select to anon, authenticated
using (true);

drop policy if exists businesses_owner_insert on public.businesses;
create policy businesses_owner_insert on public.businesses
for insert to authenticated
with check (owner_id = auth.uid());

drop policy if exists businesses_owner_update on public.businesses;
create policy businesses_owner_update on public.businesses
for update to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists businesses_owner_delete on public.businesses;
create policy businesses_owner_delete on public.businesses
for delete to authenticated
using (owner_id = auth.uid());

-- Photos policies
drop policy if exists business_photos_public_read on public.business_photos;
create policy business_photos_public_read on public.business_photos
for select to anon, authenticated
using (true);

drop policy if exists business_photos_owner_write on public.business_photos;
create policy business_photos_owner_write on public.business_photos
for insert to authenticated
with check (
  exists (
    select 1 from public.businesses b
    where b.id = business_id and b.owner_id = auth.uid()
  )
);

drop policy if exists business_photos_owner_update on public.business_photos;
create policy business_photos_owner_update on public.business_photos
for update to authenticated
using (
  exists (
    select 1 from public.businesses b
    where b.id = business_id and b.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.businesses b
    where b.id = business_id and b.owner_id = auth.uid()
  )
);

drop policy if exists business_photos_owner_delete on public.business_photos;
create policy business_photos_owner_delete on public.business_photos
for delete to authenticated
using (
  exists (
    select 1 from public.businesses b
    where b.id = business_id and b.owner_id = auth.uid()
  )
);

-- Deals policies
drop policy if exists deals_public_read_active on public.deals;
create policy deals_public_read_active on public.deals
for select to anon, authenticated
using (is_active = true);

-- (Owner write policies can be added later when deals are managed by businesses)

-- Reviews policies
drop policy if exists reviews_public_read on public.reviews;
create policy reviews_public_read on public.reviews
for select to anon, authenticated
using (true);

drop policy if exists reviews_auth_insert on public.reviews;
create policy reviews_auth_insert on public.reviews
for insert to authenticated
with check (author_id = auth.uid());

drop policy if exists reviews_author_update on public.reviews;
create policy reviews_author_update on public.reviews
for update to authenticated
using (author_id = auth.uid())
with check (author_id = auth.uid());

drop policy if exists reviews_author_delete on public.reviews;
create policy reviews_author_delete on public.reviews
for delete to authenticated
using (author_id = auth.uid());

-- Favorites policies
drop policy if exists favorites_owner_read on public.favorites;
create policy favorites_owner_read on public.favorites
for select to authenticated
using (user_id = auth.uid());

drop policy if exists favorites_owner_insert on public.favorites;
create policy favorites_owner_insert on public.favorites
for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists favorites_owner_delete on public.favorites;
create policy favorites_owner_delete on public.favorites
for delete to authenticated
using (user_id = auth.uid());

-- Guides / activity hosts
create table if not exists public.guide_listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  title text not null,
  description text not null default '',
  location text,
  phone text,
  whatsapp text,
  website text,
  instagram text,
  price_text text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists guide_listings_active_idx on public.guide_listings(is_active);
create index if not exists guide_listings_owner_idx on public.guide_listings(owner_id);

drop trigger if exists guide_listings_set_updated_at on public.guide_listings;
create trigger guide_listings_set_updated_at
before update on public.guide_listings
for each row execute function public.set_updated_at();

alter table public.guide_listings enable row level security;

drop policy if exists guide_listings_public_read_active on public.guide_listings;
create policy guide_listings_public_read_active on public.guide_listings
for select to anon, authenticated
using (is_active = true);

drop policy if exists guide_listings_owner_insert on public.guide_listings;
create policy guide_listings_owner_insert on public.guide_listings
for insert to authenticated
with check (owner_id = auth.uid());

drop policy if exists guide_listings_owner_update on public.guide_listings;
create policy guide_listings_owner_update on public.guide_listings
for update to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists guide_listings_owner_delete on public.guide_listings;
create policy guide_listings_owner_delete on public.guide_listings
for delete to authenticated
using (owner_id = auth.uid());

-- Bookings (calendar-ready)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete set null,
  guide_listing_id uuid references public.guide_listings(id) on delete set null,
  title text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  notes text,
  status text not null default 'requested' check (status in ('requested','confirmed','cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists bookings_user_idx on public.bookings(user_id, start_at desc);
create index if not exists bookings_business_idx on public.bookings(business_id, start_at desc);
create index if not exists bookings_guide_idx on public.bookings(guide_listing_id, start_at desc);

alter table public.bookings enable row level security;

drop policy if exists bookings_owner_read on public.bookings;
create policy bookings_owner_read on public.bookings
for select to authenticated
using (user_id = auth.uid());

drop policy if exists bookings_owner_insert on public.bookings;
create policy bookings_owner_insert on public.bookings
for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists bookings_owner_update on public.bookings;
create policy bookings_owner_update on public.bookings
for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists bookings_owner_delete on public.bookings;
create policy bookings_owner_delete on public.bookings
for delete to authenticated
using (user_id = auth.uid());

