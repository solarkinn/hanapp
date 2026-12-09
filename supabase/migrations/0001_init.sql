-- Hanapp schema: run once in the Supabase SQL editor (or `supabase db push`).
-- Tables, row-level security, inventory search, sale recording and stock history.

create extension if not exists pg_trgm with schema extensions;

-- ---------------------------------------------------------------------------
-- Profiles (one per auth user)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'owner', 'staff')),
  created_at timestamptz not null default now()
);

-- Create the profile from sign-up metadata ({ name, role }).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    case when new.raw_user_meta_data ->> 'role' = 'owner' then 'owner' else 'customer' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Stores
-- hours: { "mon": {"open":"08:00","close":"18:00"} | null, ... "sun": ... }
-- ---------------------------------------------------------------------------
create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  category text not null,
  description text not null default '',
  address text not null default '',
  city text not null default '',
  latitude double precision,
  longitude double precision,
  hours jsonb not null default '{}'::jsonb,
  contact_phone text not null default '',
  contact_email text not null default '',
  contact_link text not null default '',
  created_at timestamptz not null default now()
);

create unique index stores_one_per_owner on public.stores (owner_id);
create index stores_name_trgm on public.stores using gin (name extensions.gin_trgm_ops);
create index stores_category on public.stores (category);

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
-- Generated columns need an IMMUTABLE expression; array_to_string is only STABLE.
create function public.product_search_text(p_name text, p_aliases text[], p_category text)
returns text
language sql
immutable
set search_path = ''
as $$
  select lower(p_name || ' ' || array_to_string(p_aliases, ' ') || ' ' || p_category);
$$;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  aliases text[] not null default '{}',
  category text not null default '',
  unit text not null default 'pc',
  price numeric(12, 2) not null check (price >= 0),
  quantity integer not null default 0 check (quantity >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  search_text text generated always as (public.product_search_text(name, aliases, category)) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_store on public.products (store_id);
create index products_search_trgm on public.products using gin (search_text extensions.gin_trgm_ops);

create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_touch
  before update on public.products
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Stock movements: every quantity change, so end-of-day stock can be
-- reconstructed for any past date (Daily Sales Report).
-- ---------------------------------------------------------------------------
create table public.stock_movements (
  id bigint generated always as identity primary key,
  store_id uuid not null references public.stores (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  delta integer not null,
  reason text not null check (reason in ('initial', 'adjust', 'sale')),
  created_at timestamptz not null default now()
);

create index stock_movements_product_time on public.stock_movements (product_id, created_at);

create function public.log_stock_movement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.quantity <> 0 then
      insert into public.stock_movements (store_id, product_id, delta, reason)
      values (new.store_id, new.id, new.quantity, 'initial');
    end if;
  elsif new.quantity <> old.quantity then
    insert into public.stock_movements (store_id, product_id, delta, reason)
    values (
      new.store_id,
      new.id,
      new.quantity - old.quantity,
      coalesce(nullif(current_setting('hanapp.stock_reason', true), ''), 'adjust')
    );
  end if;
  return new;
end;
$$;

create trigger products_stock_log
  after insert or update of quantity on public.products
  for each row execute function public.log_stock_movement();

-- ---------------------------------------------------------------------------
-- Sales
-- ---------------------------------------------------------------------------
create table public.sales (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  total numeric(12, 2) generated always as (quantity * unit_price) stored,
  sold_at timestamptz not null default now(),
  recorded_by uuid references auth.users (id) on delete set null
);

create index sales_store_time on public.sales (store_id, sold_at);

-- ---------------------------------------------------------------------------
-- Daily reports (saved snapshots; the PDF is rendered from the snapshot)
-- ---------------------------------------------------------------------------
create table public.daily_reports (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  report_date date not null,
  totals jsonb not null,
  ai_summary jsonb not null,
  pdf_url text,
  generated_at timestamptz not null default now(),
  unique (store_id, report_date)
);

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.stock_movements enable row level security;
alter table public.sales enable row level security;
alter table public.daily_reports enable row level security;

create function public.owns_store(p_store_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.stores s
    where s.id = p_store_id and s.owner_id = (select auth.uid())
  );
$$;

create policy "own profile read" on public.profiles
  for select using (id = (select auth.uid()));
create policy "own profile update" on public.profiles
  for update using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Users may rename themselves but never change their role.
revoke update on public.profiles from anon, authenticated;
grant update (name) on public.profiles to authenticated;

-- Store profiles and inventory are public so guests can browse and chat.
create policy "stores are public" on public.stores
  for select using (true);
create policy "owners create their store" on public.stores
  for insert with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'owner')
  );
create policy "owners update their store" on public.stores
  for update using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "owners delete their store" on public.stores
  for delete using (owner_id = (select auth.uid()));

create policy "products are public" on public.products
  for select using (true);
create policy "owners insert products" on public.products
  for insert with check (public.owns_store(store_id));
create policy "owners update products" on public.products
  for update using (public.owns_store(store_id)) with check (public.owns_store(store_id));
create policy "owners delete products" on public.products
  for delete using (public.owns_store(store_id));

create policy "owners read stock movements" on public.stock_movements
  for select using (public.owns_store(store_id));

create policy "owners read sales" on public.sales
  for select using (public.owns_store(store_id));
create policy "owners delete sales" on public.sales
  for delete using (public.owns_store(store_id));

create policy "owners manage reports" on public.daily_reports
  for all using (public.owns_store(store_id)) with check (public.owns_store(store_id));

-- ---------------------------------------------------------------------------
-- record_sale: insert a sale and reduce stock atomically (owner only).
-- ---------------------------------------------------------------------------
create function public.record_sale(p_product_id uuid, p_quantity integer, p_unit_price numeric default null)
returns public.sales
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products;
  v_sale public.sales;
begin
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'Quantity must be at least 1';
  end if;

  select * into v_product from public.products where id = p_product_id for update;
  if not found or not public.owns_store(v_product.store_id) then
    raise exception 'Product not found';
  end if;
  if v_product.quantity < p_quantity then
    raise exception 'Only % % left in stock', v_product.quantity, v_product.unit;
  end if;

  perform set_config('hanapp.stock_reason', 'sale', true);
  update public.products set quantity = quantity - p_quantity where id = p_product_id;
  perform set_config('hanapp.stock_reason', '', true);

  insert into public.sales (store_id, product_id, product_name, quantity, unit_price, recorded_by)
  values (
    v_product.store_id,
    v_product.id,
    v_product.name,
    p_quantity,
    coalesce(p_unit_price, v_product.price),
    (select auth.uid())
  )
  returning * into v_sale;

  return v_sale;
end;
$$;

-- void_sale: delete a mistaken sale and put the stock back (owner only).
create function public.void_sale(p_sale_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sale public.sales;
begin
  select * into v_sale from public.sales where id = p_sale_id for update;
  if not found or not public.owns_store(v_sale.store_id) then
    raise exception 'Sale not found';
  end if;

  if v_sale.product_id is not null then
    perform set_config('hanapp.stock_reason', 'sale', true);
    update public.products set quantity = quantity + v_sale.quantity where id = v_sale.product_id;
    perform set_config('hanapp.stock_reason', '', true);
  end if;

  delete from public.sales where id = p_sale_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- search_inventory: fuzzy product search inside ONE store.
-- Handles aliases and misspellings via trigram similarity.
-- ---------------------------------------------------------------------------
create function public.search_inventory(p_store_id uuid, p_query text, p_limit integer default 5)
returns table (
  id uuid,
  name text,
  aliases text[],
  category text,
  unit text,
  price numeric,
  quantity integer,
  low_stock_threshold integer,
  updated_at timestamptz,
  score real
)
language sql
stable
set search_path = public, extensions
as $$
  with q as (select lower(trim(coalesce(p_query, ''))) as text)
  select p.id, p.name, p.aliases, p.category, p.unit, p.price, p.quantity,
         p.low_stock_threshold, p.updated_at,
         greatest(
           word_similarity(q.text, p.search_text),
           similarity(q.text, lower(p.name)),
           case when p.search_text like '%' || q.text || '%' then 1.0 else 0 end
         )::real as score
  from public.products p, q
  where p.store_id = p_store_id
    and q.text <> ''
    and (
      p.search_text like '%' || q.text || '%'
      or word_similarity(q.text, p.search_text) > 0.35
      or similarity(q.text, lower(p.name)) > 0.25
    )
  order by score desc, p.quantity desc
  limit least(greatest(coalesce(p_limit, 5), 1), 20);
$$;

-- ---------------------------------------------------------------------------
-- delete_my_account: lets a signed-in user erase their account and data
-- (Data Privacy Act, RA 10173). Cascades to profile, store, products, sales.
-- ---------------------------------------------------------------------------
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.record_sale(uuid, integer, numeric) from public, anon;
revoke execute on function public.void_sale(uuid) from public, anon;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.record_sale(uuid, integer, numeric) to authenticated;
grant execute on function public.void_sale(uuid) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
grant execute on function public.search_inventory(uuid, text, integer) to anon, authenticated;
