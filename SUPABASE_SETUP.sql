-- HEZLEE production baseline. Run in Supabase SQL Editor after backing up any existing data.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text, phone text, role text not null default 'customer' check (role in ('customer','admin')),
 created_at timestamptz default now()
);
create table if not exists public.products (
 id uuid primary key default gen_random_uuid(),
 slug text unique,
 name text,
 category text,
 description text,
 price numeric(10,2) default 0,
 stock integer not null default 0,
 max_quantity integer not null default 5,
 image_url text,
 is_published boolean not null default false,
 created_at timestamptz default now(),
 updated_at timestamptz default now()
);
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 reference text unique,
 customer_name text,
 phone text,
 email text,
 delivery_address jsonb,
 subtotal numeric(10,2),
 delivery_fee numeric(10,2),
 total numeric(10,2),
 status text not null default 'pending',
 payment_status text not null default 'pending',
 tracking_id text unique,
 razorpay_order_id text,
 razorpay_payment_id text,
 channel text not null default 'website',
 created_at timestamptz default now(),
 updated_at timestamptz default now()
);
create table if not exists public.order_items (
 id uuid primary key default gen_random_uuid(),
 order_id uuid references public.orders(id) on delete cascade,
 product_name text,
 selected_size text,
 quantity integer not null default 1,
 unit_price numeric(10,2),
 created_at timestamptz default now()
);
create table if not exists public.addresses (
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete cascade,
 line1 text,
 city text,
 state text,
 pin text,
 created_at timestamptz default now()
);
create table if not exists public.product_variants (
 id uuid primary key default gen_random_uuid(),
 product_id uuid references public.products(id) on delete cascade,
 label text
);
create table if not exists public.product_images (
 id uuid primary key default gen_random_uuid(),
 product_id uuid references public.products(id) on delete cascade,
 url text
);
alter table public.profiles add column if not exists role text not null default 'customer';
alter table public.products add column if not exists max_quantity integer not null default 5 check(max_quantity > 0);
alter table public.products add column if not exists image_url text;
alter table public.products add column if not exists updated_at timestamptz default now();
alter table public.products add column if not exists is_published boolean not null default false;
alter table public.products add column if not exists stock integer not null default 0;
alter table public.orders add column if not exists tracking_id text unique;
alter table public.orders add column if not exists payment_status text not null default 'unpaid' check(payment_status in ('unpaid','pending','paid','failed','refunded'));
alter table public.orders add column if not exists razorpay_order_id text;
alter table public.orders add column if not exists razorpay_payment_id text;
alter table public.orders add column if not exists updated_at timestamptz default now();
alter table public.orders add column if not exists channel text not null default 'website';
alter table public.orders add column if not exists subtotal numeric(10,2);
alter table public.orders add column if not exists delivery_fee numeric(10,2);
alter table public.orders add column if not exists total numeric(10,2);
alter table public.orders add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.orders add column if not exists reference text;
alter table public.orders add column if not exists customer_name text;
alter table public.orders add column if not exists phone text;
alter table public.orders add column if not exists email text;
alter table public.orders add column if not exists delivery_address jsonb;
alter table public.orders add column if not exists status text not null default 'pending';
alter table public.order_items add column if not exists product_name text;
alter table public.order_items add column if not exists selected_size text;
alter table public.order_items add column if not exists quantity integer not null default 1 check(quantity > 0);
alter table public.order_items add column if not exists unit_price numeric(10,2);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.addresses enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;

-- Role is read-only to customers. Only a trusted project owner should promote an admin.
drop policy if exists "Customers can view own profile" on public.profiles;
create policy "Read own profile" on public.profiles for select to authenticated using(auth.uid()=id);
drop policy if exists "Customers can update own profile" on public.profiles;
create policy "Update own non-role profile fields" on public.profiles for update to authenticated using(auth.uid()=id) with check(auth.uid()=id and role='customer');

drop policy if exists "Public catalogue read" on public.products;
create policy "Public catalogue read" on public.products for select to anon,authenticated using(is_published=true or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
create policy "Admin manages products" on public.products for all to authenticated using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists "Customers can view own orders" on public.orders;
create policy "Customers read own orders" on public.orders for select to authenticated using(auth.uid()=user_id);
create policy "Admin manages orders" on public.orders for all to authenticated using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "Customers can view own order items" on public.order_items;
create policy "Customers read own order items" on public.order_items for select to authenticated using(exists(select 1 from public.orders o where o.id=order_id and o.user_id=auth.uid()));
create policy "Admin manages order items" on public.order_items for all to authenticated using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists "Customers can view own addresses" on public.addresses;
create policy "Customers read own addresses" on public.addresses for select to authenticated using(auth.uid()=user_id);
drop policy if exists "Customers can insert own addresses" on public.addresses;
create policy "Customers insert own addresses" on public.addresses for insert to authenticated with check(auth.uid()=user_id);
drop policy if exists "Customers can update own addresses" on public.addresses;
create policy "Customers update own addresses" on public.addresses for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);

-- Create the product-images bucket in Storage (public read; authenticated admin-only writes).
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Product images public read" on storage.objects;
create policy "Product images public read" on storage.objects for select using(bucket_id='product-images');
drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects for insert to authenticated with check(bucket_id='product-images' and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects for update to authenticated using(bucket_id='product-images' and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects for delete to authenticated using(bucket_id='product-images' and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

-- IMPORTANT: Promote the intended administrator manually after creating that account:
-- update public.profiles set role='admin' where id=(select id from auth.users where email='YOUR_ADMIN_EMAIL');
-- Never expose the service role key or Razorpay secret in NEXT_PUBLIC_* variables.

-- Create a profile for each new auth user. Promote hezleeindia@gmail.com automatically.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,full_name,phone,role)
 values(
  new.id,
  coalesce(new.raw_user_meta_data->>'full_name',''),
  new.phone,
  case when lower(coalesce(new.email,'')) = 'hezleeindia@gmail.com' then 'admin' else 'customer' end
 )
 on conflict(id) do update
 set role = case when lower(coalesce(new.email,'')) = 'hezleeindia@gmail.com' then 'admin' else public.profiles.role end;
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

update public.profiles
set role = 'admin'
where id in (select id from auth.users where lower(email) = 'hezleeindia@gmail.com');
