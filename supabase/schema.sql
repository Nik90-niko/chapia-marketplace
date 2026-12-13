create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  account_type text not null default 'customer' check (account_type in ('customer', 'seller', 'delivery_agent', 'administrator')),
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.sellers (
  id uuid primary key references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'active', 'suspended')),
  listing_fee_paid boolean not null default false,
  listing_fee_paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.shops (
  seller_id uuid primary key references public.sellers(id) on delete cascade,
  name text not null,
  description text not null default '',
  location text not null default '',
  logo_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.sellers(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null check (char_length(name) between 2 and 120),
  description text not null default '',
  price numeric(12, 2) not null check (price >= 0),
  image_url text,
  stock_quantity integer not null default 1 check (stock_quantity >= 0),
  status text not null default 'active' check (status in ('active', 'draft', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_created_at_idx on public.products(created_at desc);
create index if not exists products_seller_idx on public.products(seller_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_type text;
  selected_name text;
begin
  selected_type := coalesce(new.raw_user_meta_data ->> 'account_type', 'customer');
  if selected_type not in ('customer', 'seller') then
    selected_type := 'customer';
  end if;
  selected_name := coalesce(new.raw_user_meta_data ->> 'full_name', '');

  insert into public.profiles (id, full_name, account_type)
  values (new.id, selected_name, selected_type);

  if selected_type = 'seller' then
    insert into public.sellers (id) values (new.id);
    insert into public.shops (seller_id, name)
    values (new.id, coalesce(nullif(selected_name, ''), 'New seller') || '''s Shop');
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.start_seller_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  current_name text;
begin
  if current_user_id is null then
    raise exception 'Authentication is required';
  end if;

  update public.profiles
  set account_type = 'seller', updated_at = now()
  where id = current_user_id
  returning full_name into current_name;

  if not found then
    raise exception 'Profile not found';
  end if;

  insert into public.sellers (id) values (current_user_id)
  on conflict (id) do nothing;
  insert into public.shops (seller_id, name)
  values (current_user_id, coalesce(nullif(current_name, ''), 'New seller') || '''s Shop')
  on conflict (seller_id) do nothing;
end;
$$;
grant execute on function public.start_seller_account() to authenticated;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.sellers enable row level security;
alter table public.shops enable row level security;
alter table public.products enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id and account_type in ('customer', 'seller'));

drop policy if exists "Categories are readable" on public.categories;
create policy "Categories are readable" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "Seller reads own seller record" on public.sellers;
create policy "Seller reads own seller record" on public.sellers
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "Shops are publicly readable" on public.shops;
create policy "Shops are publicly readable" on public.shops
  for select to anon, authenticated using (true);
drop policy if exists "Seller updates own shop" on public.shops;
create policy "Seller updates own shop" on public.shops
  for update to authenticated using ((select auth.uid()) = seller_id)
  with check ((select auth.uid()) = seller_id);

drop policy if exists "Active products are publicly readable" on public.products;
create policy "Active products are publicly readable" on public.products
  for select to anon, authenticated using (
    status = 'active'
    or (select auth.uid()) = seller_id
  );
drop policy if exists "Paid active sellers create products" on public.products;
create policy "Paid active sellers create products" on public.products
  for insert to authenticated with check (
    (select auth.uid()) = seller_id
    and exists (
      select 1 from public.sellers s
      where s.id = (select auth.uid())
        and s.status = 'active'
        and s.listing_fee_paid = true
    )
  );
drop policy if exists "Seller edits own products" on public.products;
create policy "Seller edits own products" on public.products
  for update to authenticated using ((select auth.uid()) = seller_id)
  with check (
    (select auth.uid()) = seller_id
    and exists (
      select 1 from public.sellers s
      where s.id = (select auth.uid())
        and s.status = 'active'
        and s.listing_fee_paid = true
    )
  );
drop policy if exists "Seller deletes own products" on public.products;
create policy "Seller deletes own products" on public.products
  for delete to authenticated using ((select auth.uid()) = seller_id);

insert into public.categories (name, slug) values
  ('Electronics', 'electronics'), ('Phones', 'phones'), ('Fashion', 'fashion'),
  ('Shoes', 'shoes'), ('Beauty', 'beauty'), ('Furniture', 'furniture'),
  ('Home Appliances', 'home-appliances'), ('Groceries', 'groceries'),
  ('Computers', 'computers'), ('Vehicles', 'vehicles'), ('Agriculture', 'agriculture'),
  ('Sports', 'sports'), ('Books', 'books'), ('Other Products', 'other-products')
on conflict (slug) do nothing;

grant select on public.categories to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.sellers to authenticated;
grant select on public.shops to anon, authenticated;
grant update on public.shops to authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
