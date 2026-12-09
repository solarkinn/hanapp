-- Hanapp orders: customers reserve items through the chat and pay at the store.
-- Run after 0001_init.sql in the Supabase SQL editor (or `supabase db push`).
--
-- Flow: place_order reserves stock right away (stock goes down) -> the owner marks the
-- order completed when the customer pays and picks up (it becomes sales) or cancels it
-- (stock goes back). Pending orders expire after 24 hours and return their stock.

-- Stock movements caused by orders get their own reason, so reports can tell them apart.
alter table public.stock_movements drop constraint stock_movements_reason_check;
alter table public.stock_movements
  add constraint stock_movements_reason_check check (reason in ('initial', 'adjust', 'sale', 'order'));

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  store_id uuid not null references public.stores (id) on delete cascade,
  customer_id uuid references auth.users (id) on delete set null,
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  -- Philippine mobile number, stored as 09XXXXXXXXX.
  customer_phone text not null check (customer_phone ~ '^09[0-9]{9}$'),
  status text not null default 'pending' check (status in ('pending', 'completed', 'cancelled', 'expired')),
  total numeric(12, 2) not null check (total >= 0),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours',
  closed_at timestamptz
);

create index orders_store_status on public.orders (store_id, status, created_at desc);
create index orders_customer on public.orders (customer_id, created_at desc);
create index orders_pending_expiry on public.orders (expires_at) where status = 'pending';

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  unit text not null,
  quantity integer not null check (quantity between 1 and 99),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  total numeric(12, 2) generated always as (quantity * unit_price) stored
);

create index order_items_order on public.order_items (order_id);

-- Reads go through RLS; every write goes through the functions below.
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "owners and customers read orders" on public.orders
  for select using (public.owns_store(store_id) or customer_id = (select auth.uid()));

create policy "owners and customers read order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (public.owns_store(o.store_id) or o.customer_id = (select auth.uid()))
    )
  );

-- ---------------------------------------------------------------------------
-- expire_orders: return stock for pending orders past their pickup deadline.
-- Called before anything that reads or changes orders, so expiry needs no scheduler.
-- ---------------------------------------------------------------------------
create function public.expire_orders(p_store_id uuid default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order record;
  v_count integer := 0;
begin
  for v_order in
    select id from public.orders
    where status = 'pending' and expires_at < now()
      and (p_store_id is null or store_id = p_store_id)
    for update skip locked
  loop
    perform set_config('hanapp.stock_reason', 'order', true);
    update public.products p set quantity = p.quantity + i.quantity
    from public.order_items i
    where i.order_id = v_order.id and i.product_id = p.id;
    perform set_config('hanapp.stock_reason', '', true);

    update public.orders set status = 'expired', closed_at = now() where id = v_order.id;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- place_order: reserve items for pickup. Guests may order with a name and phone.
-- p_items: [{"product_id": "<uuid>", "quantity": 2}, ...]
-- ---------------------------------------------------------------------------
create function public.place_order(p_store_id uuid, p_items jsonb, p_name text, p_phone text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_order_id uuid;
  v_code text;
  v_total numeric(12, 2) := 0;
  v_item record;
  v_product public.products;
begin
  if char_length(v_name) not between 1 and 80 then
    raise exception 'Enter your name';
  end if;
  if coalesce(p_phone, '') !~ '^09[0-9]{9}$' then
    raise exception 'Enter a valid mobile number, e.g. 0917 123 4567';
  end if;
  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'An order needs 1 to 20 items';
  end if;
  if jsonb_array_length(p_items) not between 1 and 20 then
    raise exception 'An order needs 1 to 20 items';
  end if;
  if not exists (select 1 from public.stores where id = p_store_id) then
    raise exception 'Store not found';
  end if;

  perform public.expire_orders(p_store_id);

  -- Guests can order, so limit how much stock one phone number can hold at a store.
  if (select count(*) from public.orders
      where store_id = p_store_id and customer_phone = p_phone and status = 'pending') >= 3 then
    raise exception 'You already have 3 orders waiting for pickup at this store';
  end if;

  loop
    v_code := 'HN-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));
    exit when not exists (select 1 from public.orders where code = v_code);
  end loop;

  insert into public.orders (code, store_id, customer_id, customer_name, customer_phone, total)
  values (v_code, p_store_id, (select auth.uid()), v_name, p_phone, 0)
  returning id into v_order_id;

  -- Lock products in a stable order so concurrent orders cannot deadlock.
  for v_item in
    select (e.item ->> 'product_id')::uuid as product_id, sum((e.item ->> 'quantity')::integer)::integer as quantity
    from jsonb_array_elements(p_items) as e(item)
    group by 1
    order by 1
  loop
    if v_item.quantity is null or v_item.quantity not between 1 and 99 then
      raise exception 'Each item needs a quantity from 1 to 99';
    end if;

    select * into v_product from public.products
    where id = v_item.product_id and store_id = p_store_id
    for update;
    if not found then
      raise exception 'A product in this order is no longer sold here';
    end if;
    if v_product.quantity < v_item.quantity then
      raise exception 'Only % left of %', v_product.quantity, v_product.name;
    end if;

    perform set_config('hanapp.stock_reason', 'order', true);
    update public.products set quantity = quantity - v_item.quantity where id = v_product.id;
    perform set_config('hanapp.stock_reason', '', true);

    insert into public.order_items (order_id, product_id, product_name, unit, quantity, unit_price)
    values (v_order_id, v_product.id, v_product.name, v_product.unit, v_item.quantity, v_product.price);
    v_total := v_total + v_item.quantity * v_product.price;
  end loop;

  update public.orders set total = v_total where id = v_order_id;
  return v_order_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- get_order: the receipt. Anyone holding the order id (an unguessable UUID) may read it,
-- which is how guests see their receipts. The phone number is masked except for the owner.
-- ---------------------------------------------------------------------------
create function public.get_order(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_store public.stores;
  v_is_owner boolean;
begin
  select * into v_order from public.orders where id = p_order_id;
  if not found then
    return null;
  end if;
  if v_order.status = 'pending' and v_order.expires_at < now() then
    perform public.expire_orders(v_order.store_id);
    select * into v_order from public.orders where id = p_order_id;
  end if;

  select * into v_store from public.stores where id = v_order.store_id;
  v_is_owner := public.owns_store(v_order.store_id);

  return jsonb_build_object(
    'id', v_order.id,
    'code', v_order.code,
    'status', v_order.status,
    'total', v_order.total,
    'createdAt', v_order.created_at,
    'expiresAt', v_order.expires_at,
    'closedAt', v_order.closed_at,
    'customerName', v_order.customer_name,
    'customerPhone', case when v_is_owner then v_order.customer_phone
                          else '••••••' || right(v_order.customer_phone, 4) end,
    'store', jsonb_build_object(
      'id', v_store.id,
      'name', v_store.name,
      'address', concat_ws(', ', nullif(v_store.address, ''), nullif(v_store.city, '')),
      'phone', v_store.contact_phone
    ),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', i.product_name, 'unit', i.unit, 'quantity', i.quantity,
        'unitPrice', i.unit_price, 'total', i.total
      ) order by i.id)
      from public.order_items i where i.order_id = v_order.id
    ), '[]'::jsonb)
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- cancel_order: the owner, the signed-in customer, or a guest with the order's phone number.
-- ---------------------------------------------------------------------------
create function public.cancel_order(p_order_id uuid, p_phone text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  -- coalesce: for guest orders customer_id and auth.uid() are both NULL, and NULL must never mean "allowed".
  if not found or not coalesce(
    public.owns_store(v_order.store_id)
    or (v_order.customer_id is not null and v_order.customer_id = (select auth.uid()))
    or (p_phone is not null and p_phone = v_order.customer_phone),
    false
  ) then
    raise exception 'Order not found';
  end if;
  if v_order.status <> 'pending' then
    raise exception 'This order is already %', v_order.status;
  end if;

  perform set_config('hanapp.stock_reason', 'order', true);
  update public.products p set quantity = p.quantity + i.quantity
  from public.order_items i
  where i.order_id = v_order.id and i.product_id = p.id;
  perform set_config('hanapp.stock_reason', '', true);

  update public.orders set status = 'cancelled', closed_at = now() where id = v_order.id;
end;
$$;

-- ---------------------------------------------------------------------------
-- complete_order: the customer paid at the store and picked up (owner only).
-- Stock was already reserved, so this records sales without touching stock again.
-- ---------------------------------------------------------------------------
create function public.complete_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or not public.owns_store(v_order.store_id) then
    raise exception 'Order not found';
  end if;
  if v_order.status <> 'pending' then
    raise exception 'This order is already %', v_order.status;
  end if;

  insert into public.sales (store_id, product_id, product_name, quantity, unit_price, recorded_by)
  select v_order.store_id, i.product_id, i.product_name, i.quantity, i.unit_price, (select auth.uid())
  from public.order_items i where i.order_id = v_order.id;

  update public.orders set status = 'completed', closed_at = now() where id = v_order.id;
end;
$$;

revoke execute on function public.expire_orders(uuid) from public;
revoke execute on function public.place_order(uuid, jsonb, text, text) from public;
revoke execute on function public.get_order(uuid) from public;
revoke execute on function public.cancel_order(uuid, text) from public;
revoke execute on function public.complete_order(uuid) from public, anon;
grant execute on function public.expire_orders(uuid) to anon, authenticated;
grant execute on function public.place_order(uuid, jsonb, text, text) to anon, authenticated;
grant execute on function public.get_order(uuid) to anon, authenticated;
grant execute on function public.cancel_order(uuid, text) to anon, authenticated;
grant execute on function public.complete_order(uuid) to authenticated;
