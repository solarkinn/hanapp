-- Hanapp store photos and direct wallet payments.
-- Run after 0002_orders.sql in the Supabase SQL editor (or `supabase db push`).
--
-- Payments go straight from the customer's wallet app to the store's. Hanapp never holds or
-- moves money, and it cannot see whether money arrived: only the owner can confirm that.
--
-- payment_status:
--   unpaid -> submitted (customer sent a reference number) -> confirmed (owner saw the money)
--                                                          -> rejected  (owner didn't; may resubmit)
--   confirmed -> refund_due (paid order cancelled by the owner) -> refunded

-- ---------------------------------------------------------------------------
-- Store photo and payment details
-- ---------------------------------------------------------------------------
alter table public.stores
  add column photo_path text not null default '',
  add column payment_wallet text not null default '' check (payment_wallet in ('', 'gcash', 'maya', 'qrph')),
  add column payment_account_name text not null default '' check (char_length(payment_account_name) <= 80),
  add column payment_account_number text not null default '' check (char_length(payment_account_number) <= 30),
  add column payment_qr_path text not null default '',
  -- Images always live in the store's own folder.
  add constraint stores_photo_path_check check (photo_path = '' or photo_path like id::text || '/%'),
  add constraint stores_payment_qr_path_check check (payment_qr_path = '' or payment_qr_path like id::text || '/%'),
  -- Turning payments on needs a name to check against, and a number or a QR to pay to.
  add constraint stores_payment_ready_check check (
    payment_wallet = ''
    or (payment_account_name <> '' and (payment_account_number <> '' or payment_qr_path <> ''))
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-media', 'store-media', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Files are stored as <store id>/<file>. Anyone can view them by URL; only the owner can change them.
create policy "owners read their store media" on storage.objects
  for select to authenticated using (
    bucket_id = 'store-media'
    and (storage.foldername(name))[1] in (select id::text from public.stores where owner_id = (select auth.uid()))
  );
create policy "owners add store media" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'store-media'
    and (storage.foldername(name))[1] in (select id::text from public.stores where owner_id = (select auth.uid()))
  );
create policy "owners delete store media" on storage.objects
  for delete to authenticated using (
    bucket_id = 'store-media'
    and (storage.foldername(name))[1] in (select id::text from public.stores where owner_id = (select auth.uid()))
  );

-- ---------------------------------------------------------------------------
-- Order payments
-- ---------------------------------------------------------------------------
alter table public.orders
  add column payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'submitted', 'confirmed', 'rejected', 'refund_due', 'refunded')),
  add column payment_ref text check (payment_ref ~ '^[A-Z0-9]{6,30}$'),
  add column payment_submitted_at timestamptz;

-- One reference number pays for one order at a store.
create unique index orders_payment_ref on public.orders (store_id, payment_ref) where payment_ref is not null;
create index orders_refund_due on public.orders (store_id) where payment_status = 'refund_due';

-- ---------------------------------------------------------------------------
-- submit_payment: the customer says they paid. This is a claim, not proof.
-- ---------------------------------------------------------------------------
create function public.submit_payment(p_order_id uuid, p_ref text, p_phone text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_ref text := upper(regexp_replace(coalesce(p_ref, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or not coalesce(
    (v_order.customer_id is not null and v_order.customer_id = (select auth.uid()))
    or (p_phone is not null and p_phone = v_order.customer_phone),
    false
  ) then
    raise exception 'That mobile number doesn''t match this order';
  end if;
  if v_order.status <> 'pending' or v_order.expires_at < now() then
    raise exception 'This order is no longer open. If you already paid, contact the store for a refund';
  end if;
  if v_order.payment_status not in ('unpaid', 'rejected') then
    raise exception 'A payment was already sent for this order';
  end if;
  if not exists (select 1 from public.stores where id = v_order.store_id and payment_wallet <> '') then
    raise exception 'This store only takes payment at the counter';
  end if;
  if v_ref !~ '^[A-Z0-9]{6,30}$' then
    raise exception 'Enter the reference number from your wallet app''s receipt';
  end if;

  update public.orders
  set payment_status = 'submitted', payment_ref = v_ref, payment_submitted_at = now()
  where id = v_order.id;
exception
  when unique_violation then
    raise exception 'That reference number was already used for another order';
end;
$$;

-- ---------------------------------------------------------------------------
-- review_payment: the owner checked their own wallet (owner only).
-- ---------------------------------------------------------------------------
create function public.review_payment(p_order_id uuid, p_received boolean)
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
  if v_order.status <> 'pending' or v_order.payment_status <> 'submitted' or p_received is null then
    raise exception 'This order has no payment to check';
  end if;

  if p_received then
    update public.orders set payment_status = 'confirmed' where id = v_order.id;
  else
    -- Free the reference number and leave time to correct it.
    update public.orders
    set payment_status = 'rejected', payment_ref = null,
        expires_at = greatest(expires_at, now() + interval '2 hours')
    where id = v_order.id;
  end if;
end;
$$;

-- mark_refunded: the owner sent the money back from their own wallet (owner only).
create function public.mark_refunded(p_order_id uuid)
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
  if v_order.payment_status <> 'refund_due' then
    raise exception 'This order has no refund due';
  end if;
  update public.orders set payment_status = 'refunded' where id = v_order.id;
end;
$$;

-- ---------------------------------------------------------------------------
-- expire_orders: as before, but never while a payment is waiting to be checked or confirmed.
-- ---------------------------------------------------------------------------
create or replace function public.expire_orders(p_store_id uuid default null)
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
      and payment_status in ('unpaid', 'rejected')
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
-- cancel_order: as before, plus payment rules. Once money may have moved, only the owner can
-- cancel, and a confirmed payment becomes a refund the store owes.
-- ---------------------------------------------------------------------------
create or replace function public.cancel_order(p_order_id uuid, p_phone text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_is_owner boolean;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  v_is_owner := found and coalesce(public.owns_store(v_order.store_id), false);
  -- coalesce: for guest orders customer_id and auth.uid() are both NULL, and NULL must never mean "allowed".
  if v_order.id is null or not coalesce(
    v_is_owner
    or (v_order.customer_id is not null and v_order.customer_id = (select auth.uid()))
    or (p_phone is not null and p_phone = v_order.customer_phone),
    false
  ) then
    raise exception 'Order not found';
  end if;
  if v_order.status <> 'pending' then
    raise exception 'This order is already %', v_order.status;
  end if;
  if v_order.payment_status in ('submitted', 'confirmed') and not v_is_owner then
    raise exception 'You already sent a payment. Contact the store to cancel and get a refund';
  end if;
  if v_order.payment_status = 'submitted' then
    raise exception 'Check the customer''s payment first';
  end if;

  perform set_config('hanapp.stock_reason', 'order', true);
  update public.products p set quantity = p.quantity + i.quantity
  from public.order_items i
  where i.order_id = v_order.id and i.product_id = p.id;
  perform set_config('hanapp.stock_reason', '', true);

  update public.orders
  set status = 'cancelled', closed_at = now(),
      payment_status = case when payment_status = 'confirmed' then 'refund_due' else payment_status end
  where id = v_order.id;
end;
$$;

-- ---------------------------------------------------------------------------
-- complete_order: as before, but a claimed payment must be checked before handing items over.
-- ---------------------------------------------------------------------------
create or replace function public.complete_order(p_order_id uuid)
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
  if v_order.payment_status = 'submitted' then
    raise exception 'Check the customer''s payment first';
  end if;

  insert into public.sales (store_id, product_id, product_name, quantity, unit_price, recorded_by)
  select v_order.store_id, i.product_id, i.product_name, i.quantity, i.unit_price, (select auth.uid())
  from public.order_items i where i.order_id = v_order.id;

  update public.orders set status = 'completed', closed_at = now() where id = v_order.id;
end;
$$;

-- ---------------------------------------------------------------------------
-- get_order: the receipt, now with payment details and product ids (for "order again").
-- ---------------------------------------------------------------------------
create or replace function public.get_order(p_order_id uuid)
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
    'paymentStatus', v_order.payment_status,
    'paymentRef', case when v_is_owner then v_order.payment_ref
                       else '••••' || right(v_order.payment_ref, 4) end,
    'store', jsonb_build_object(
      'id', v_store.id,
      'name', v_store.name,
      'address', concat_ws(', ', nullif(v_store.address, ''), nullif(v_store.city, '')),
      'phone', v_store.contact_phone,
      'payment', case when v_store.payment_wallet = '' then null else jsonb_build_object(
        'wallet', v_store.payment_wallet,
        'accountName', v_store.payment_account_name,
        'accountNumber', v_store.payment_account_number,
        'qrPath', v_store.payment_qr_path
      ) end
    ),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'productId', i.product_id, 'name', i.product_name, 'unit', i.unit, 'quantity', i.quantity,
        'unitPrice', i.unit_price, 'total', i.total
      ) order by i.id)
      from public.order_items i where i.order_id = v_order.id
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.submit_payment(uuid, text, text) from public;
revoke execute on function public.review_payment(uuid, boolean) from public, anon;
revoke execute on function public.mark_refunded(uuid) from public, anon;
grant execute on function public.submit_payment(uuid, text, text) to anon, authenticated;
grant execute on function public.review_payment(uuid, boolean) to authenticated;
grant execute on function public.mark_refunded(uuid) to authenticated;
