create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (char_length(name) between 2 and 100),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  sku text not null unique check (char_length(sku) between 3 and 50),
  size_ml integer not null unique check (size_ml > 0),
  price_paise integer not null check (price_paise >= 0),
  image_path text not null check (image_path like '/images/%'),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inventory (
  variant_id uuid primary key references public.variants(id) on delete restrict,
  quantity_available integer not null default 0 check (quantity_available >= 0),
  version integer not null default 0 check (version >= 0),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique check (order_number ~ '^YV-[A-F0-9]{10}$'),
  idempotency_key uuid not null unique,
  request_hash bytea not null,
  customer_name text not null check (char_length(customer_name) between 2 and 100),
  email text not null check (char_length(email) <= 254),
  email_normalized text not null,
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  phone_normalized text not null,
  address_line_1 text not null check (char_length(address_line_1) between 5 and 200),
  address_line_2 text not null default '' check (char_length(address_line_2) <= 200),
  city text not null check (char_length(city) between 1 and 100),
  state text not null check (char_length(state) between 1 and 100),
  pin_code text not null check (pin_code ~ '^[1-9][0-9]{5}$'),
  payment_method text not null default 'Cash on delivery' check (payment_method = 'Cash on delivery'),
  shipping_paise integer not null default 0 check (shipping_paise = 0),
  total_paise integer not null check (total_paise >= 0),
  status text not null default 'Confirmed' check (status in ('Confirmed','Packed','Shipped','Out for delivery','Delivered','Cancelled')),
  version integer not null default 0 check (version >= 0),
  test_order boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  variant_id uuid not null references public.variants(id) on delete restrict,
  sku_snapshot text not null,
  product_name_snapshot text not null,
  size_ml_snapshot integer not null check (size_ml_snapshot > 0),
  price_paise_snapshot integer not null check (price_paise_snapshot >= 0),
  quantity integer not null check (quantity between 1 and 5),
  line_total_paise integer generated always as (price_paise_snapshot * quantity) stored,
  unique (order_id, variant_id)
);

create table public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete restrict,
  status text not null check (status in ('Confirmed','Packed','Shipped','Out for delivery','Delivered','Cancelled')),
  created_at timestamptz not null default now()
);

create table public.stock_movements (
  id bigint generated always as identity primary key,
  variant_id uuid not null references public.variants(id) on delete restrict,
  order_id uuid references public.orders(id) on delete restrict,
  delta integer not null check (delta <> 0),
  reason text not null check (reason in ('order','cancellation','manual_adjustment')),
  created_at timestamptz not null default now()
);

create table private.app_configuration (
  singleton boolean primary key default true check (singleton),
  api_secret_hash bytea,
  admin_email text,
  admin_password_hash text,
  updated_at timestamptz not null default now()
);

create table private.admin_sessions (
  token_hash bytea primary key,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table private.rate_limits (
  key text primary key,
  window_started_at timestamptz not null,
  attempts integer not null check (attempts >= 0)
);

create index orders_email_lookup_idx on public.orders (email_normalized, order_number);
create index orders_phone_lookup_idx on public.orders (phone_normalized, order_number);
create index orders_status_created_idx on public.orders (status, created_at desc);
create index order_items_order_idx on public.order_items (order_id);
create index status_history_order_idx on public.order_status_history (order_id, created_at);
create index stock_movements_variant_idx on public.stock_movements (variant_id, created_at);
create index variants_product_idx on public.variants (product_id);
create index order_items_variant_idx on public.order_items (variant_id);
create index stock_movements_order_idx on public.stock_movements (order_id) where order_id is not null;
create index admin_sessions_expiry_idx on private.admin_sessions (expires_at) where revoked_at is null;

alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.inventory enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.stock_movements enable row level security;
alter table private.app_configuration enable row level security;
alter table private.admin_sessions enable row level security;
alter table private.rate_limits enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

insert into public.products (id, slug, name, active)
values ('00000000-0000-0000-0000-000000000001', 'organic-moisturizer', 'Organic Moisturizer', true)
on conflict (id) do update set name = excluded.name, active = excluded.active, updated_at = now();

insert into public.variants (id, product_id, sku, size_ml, price_paise, image_path, active)
values
  ('00000000-0000-0000-0000-000000000250', '00000000-0000-0000-0000-000000000001', 'YUVA-MOIST-250', 250, 50000, '/images/yuva-250ml.jpg', true),
  ('00000000-0000-0000-0000-000000000500', '00000000-0000-0000-0000-000000000001', 'YUVA-MOIST-500', 500, 90000, '/images/yuva-500ml.jpg', true),
  ('00000000-0000-0000-0000-000000000750', '00000000-0000-0000-0000-000000000001', 'YUVA-MOIST-750', 750, 120000, '/images/yuva-750ml.jpg', true)
on conflict (id) do update set price_paise = excluded.price_paise, image_path = excluded.image_path, active = excluded.active, updated_at = now();

insert into public.inventory (variant_id, quantity_available)
select id, 100 from public.variants
on conflict (variant_id) do nothing;

create or replace function private.assert_api_secret(p_secret text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare expected bytea;
begin
  select api_secret_hash into expected from private.app_configuration where singleton;
  if expected is null or extensions.digest(coalesce(p_secret, ''), 'sha256') <> expected then
    raise exception 'YUVA_UNAUTHORIZED';
  end if;
end;
$$;

create or replace function private.check_rate_limit(p_key text, p_max integer, p_window interval)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare current_attempts integer;
begin
  insert into private.rate_limits as limits (key, window_started_at, attempts)
  values (p_key, now(), 1)
  on conflict (key) do update set
    window_started_at = case when limits.window_started_at < now() - p_window then now() else limits.window_started_at end,
    attempts = case when limits.window_started_at < now() - p_window then 1 else limits.attempts + 1 end
  returning attempts into current_attempts;
  if current_attempts > p_max then raise exception 'YUVA_RATE_LIMIT'; end if;
end;
$$;

create or replace function private.record_rate_attempt(p_key text, p_window interval)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare current_attempts integer;
begin
  insert into private.rate_limits as limits (key, window_started_at, attempts)
  values (p_key, now(), 1)
  on conflict (key) do update set
    window_started_at = case when limits.window_started_at < now() - p_window then now() else limits.window_started_at end,
    attempts = case when limits.window_started_at < now() - p_window then 1 else limits.attempts + 1 end
  returning attempts into current_attempts;
  return current_attempts;
end;
$$;

create or replace function private.session_is_valid(p_token text)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from private.admin_sessions
    where token_hash = extensions.digest(coalesce(p_token, ''), 'sha256')
      and revoked_at is null and expires_at > now()
  );
$$;

create or replace function private.order_as_json(p_order_id uuid, p_mask boolean default false)
returns jsonb
language sql
security definer
set search_path = ''
stable
as $$
  select jsonb_build_object(
    'orderNumber', o.order_number,
    'status', o.status,
    'paymentMethod', o.payment_method,
    'totalPaise', o.total_paise,
    'customerName', o.customer_name,
    'maskedEmail', case when p_mask then left(o.email, 2) || '***@' || split_part(o.email, '@', 2) else o.email end,
    'maskedPhone', case when p_mask then '******' || right(o.phone, 4) else o.phone end,
    'addressLine1', case when p_mask then null else o.address_line_1 end,
    'addressLine2', case when p_mask then null else o.address_line_2 end,
    'city', o.city,
    'state', o.state,
    'pinCode', o.pin_code,
    'createdAt', o.created_at,
    'version', o.version,
    'testOrder', o.test_order,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'sku', oi.sku_snapshot, 'name', oi.product_name_snapshot, 'sizeMl', oi.size_ml_snapshot,
        'pricePaise', oi.price_paise_snapshot, 'quantity', oi.quantity, 'lineTotalPaise', oi.line_total_paise
      ) order by oi.size_ml_snapshot)
      from public.order_items oi where oi.order_id = o.id
    ), '[]'::jsonb),
    'history', coalesce((
      select jsonb_agg(jsonb_build_object('status', h.status, 'createdAt', h.created_at) order by h.created_at)
      from public.order_status_history h where h.order_id = o.id
    ), '[]'::jsonb)
  ) from public.orders o where o.id = p_order_id;
$$;

create or replace function public.get_catalogue()
returns table (id uuid, sku text, name text, size_ml integer, price_paise integer, image_path text, available boolean)
language sql
security definer
set search_path = ''
stable
as $$
  select v.id, v.sku, p.name, v.size_ml, v.price_paise, v.image_path,
    (v.active and p.active and i.quantity_available > 0) as available
  from public.variants v
  join public.products p on p.id = v.product_id
  join public.inventory i on i.variant_id = v.id
  where p.active and v.active
  order by v.size_ml;
$$;

create or replace function public.health_check(p_api_secret text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.assert_api_secret(p_api_secret);
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.create_order(
  p_api_secret text,
  p_idempotency_key uuid,
  p_customer jsonb,
  p_items jsonb,
  p_ip_hash text,
  p_test_order boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing public.orders%rowtype;
  created_id uuid := gen_random_uuid();
  created_number text;
  input_hash bytea;
  item jsonb;
  requested_sku text;
  requested_quantity integer;
  selected_variant record;
  calculated_total integer := 0;
  normal_email text := lower(trim(p_customer->>'email'));
  normal_phone text := regexp_replace(regexp_replace(trim(p_customer->>'phone'), '^\+91', ''), '[^0-9]', '', 'g');
begin
  perform private.assert_api_secret(p_api_secret);
  perform private.check_rate_limit('order:' || coalesce(p_ip_hash, ''), 12, interval '15 minutes');
  if p_idempotency_key is null then raise exception 'YUVA_INVALID_CART'; end if;
  input_hash := extensions.digest((p_customer || jsonb_build_object('items', p_items, 'testOrder', p_test_order))::text, 'sha256');
  select * into existing from public.orders where idempotency_key = p_idempotency_key;
  if found then
    if existing.request_hash <> input_hash then raise exception 'YUVA_IDEMPOTENCY_CONFLICT'; end if;
    return private.order_as_json(existing.id, false);
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 3 then raise exception 'YUVA_INVALID_CART'; end if;
  if (select count(*) <> count(distinct value->>'sku') from jsonb_array_elements(p_items)) then raise exception 'YUVA_INVALID_CART'; end if;
  if char_length(trim(p_customer->>'name')) not between 2 and 100
    or normal_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or char_length(normal_email) > 254
    or normal_phone !~ '^[6-9][0-9]{9}$'
    or char_length(trim(p_customer->>'addressLine1')) not between 5 and 200
    or char_length(coalesce(trim(p_customer->>'addressLine2'), '')) > 200
    or char_length(trim(p_customer->>'city')) not between 1 and 100
    or char_length(trim(p_customer->>'state')) not between 1 and 100
    or trim(p_customer->>'pinCode') !~ '^[1-9][0-9]{5}$'
  then raise exception 'YUVA_INVALID_CUSTOMER'; end if;

  loop
    created_number := 'YV-' || upper(encode(extensions.gen_random_bytes(5), 'hex'));
    exit when not exists (select 1 from public.orders where order_number = created_number);
  end loop;

  insert into public.orders (
    id, order_number, idempotency_key, request_hash, customer_name, email, email_normalized, phone, phone_normalized,
    address_line_1, address_line_2, city, state, pin_code, total_paise, test_order
  ) values (
    created_id, created_number, p_idempotency_key, input_hash, trim(p_customer->>'name'), normal_email, normal_email, normal_phone, normal_phone,
    trim(p_customer->>'addressLine1'), coalesce(trim(p_customer->>'addressLine2'), ''), trim(p_customer->>'city'), trim(p_customer->>'state'), trim(p_customer->>'pinCode'), 0, p_test_order
  );

  for item in select value from jsonb_array_elements(p_items) loop
    requested_sku := item->>'sku';
    if jsonb_typeof(item->'quantity') <> 'number' or (item->>'quantity')::numeric % 1 <> 0 then raise exception 'YUVA_INVALID_CART'; end if;
    requested_quantity := (item->>'quantity')::integer;
    if requested_quantity < 1 or requested_quantity > 5 then raise exception 'YUVA_INVALID_CART'; end if;
    select v.id, v.sku, v.size_ml, v.price_paise, p.name, i.quantity_available
      into selected_variant
      from public.variants v join public.products p on p.id = v.product_id join public.inventory i on i.variant_id = v.id
      where v.sku = requested_sku and v.active and p.active for update of i;
    if not found or selected_variant.quantity_available < requested_quantity then raise exception 'YUVA_OUT_OF_STOCK'; end if;
    update public.inventory set quantity_available = quantity_available - requested_quantity, version = version + 1, updated_at = now() where variant_id = selected_variant.id;
    insert into public.order_items (order_id, variant_id, sku_snapshot, product_name_snapshot, size_ml_snapshot, price_paise_snapshot, quantity)
      values (created_id, selected_variant.id, selected_variant.sku, selected_variant.name, selected_variant.size_ml, selected_variant.price_paise, requested_quantity);
    insert into public.stock_movements (variant_id, order_id, delta, reason) values (selected_variant.id, created_id, -requested_quantity, 'order');
    calculated_total := calculated_total + selected_variant.price_paise * requested_quantity;
  end loop;
  update public.orders set total_paise = calculated_total, updated_at = now() where id = created_id;
  insert into public.order_status_history (order_id, status) values (created_id, 'Confirmed');
  return private.order_as_json(created_id, false);
exception when unique_violation then
  select * into existing from public.orders where idempotency_key = p_idempotency_key;
  if found and existing.request_hash = input_hash then return private.order_as_json(existing.id, false); end if;
  raise;
end;
$$;

create or replace function public.track_order(p_api_secret text, p_order_number text, p_contact text, p_ip_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare found_id uuid;
begin
  perform private.assert_api_secret(p_api_secret);
  perform private.check_rate_limit('track:' || coalesce(p_ip_hash, ''), 20, interval '15 minutes');
  select id into found_id from public.orders
  where order_number = upper(trim(p_order_number)) and (email_normalized = lower(trim(p_contact)) or phone_normalized = regexp_replace(trim(p_contact), '[^0-9]', '', 'g'));
  if not found then return null; end if;
  return private.order_as_json(found_id, true);
end;
$$;

create or replace function public.seller_login(p_api_secret text, p_email text, p_password text, p_ip_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare config private.app_configuration%rowtype; raw_token text; expiry timestamptz := now() + interval '8 hours'; attempts integer;
begin
  perform private.assert_api_secret(p_api_secret);
  select * into config from private.app_configuration where singleton;
  if lower(trim(p_email)) <> lower(config.admin_email) or config.admin_password_hash is null or extensions.crypt(p_password, config.admin_password_hash) <> config.admin_password_hash then
    attempts := private.record_rate_attempt('login:' || coalesce(p_ip_hash, ''), interval '15 minutes');
    return jsonb_build_object('ok', false, 'rateLimited', attempts > 5);
  end if;
  delete from private.rate_limits where key = 'login:' || coalesce(p_ip_hash, '');
  raw_token := encode(extensions.gen_random_bytes(32), 'hex');
  delete from private.admin_sessions where expires_at < now() or revoked_at is not null;
  insert into private.admin_sessions (token_hash, expires_at) values (extensions.digest(raw_token, 'sha256'), expiry);
  return jsonb_build_object('ok', true, 'token', raw_token, 'expiresAt', expiry);
end;
$$;

create or replace function public.seller_session_valid(p_api_secret text, p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.assert_api_secret(p_api_secret);
  return jsonb_build_object('valid', private.session_is_valid(p_token));
end;
$$;

create or replace function public.seller_logout(p_api_secret text, p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.assert_api_secret(p_api_secret);
  update private.admin_sessions set revoked_at = now() where token_hash = extensions.digest(coalesce(p_token, ''), 'sha256');
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.seller_dashboard(p_api_secret text, p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.assert_api_secret(p_api_secret);
  if not private.session_is_valid(p_token) then raise exception 'YUVA_UNAUTHORIZED'; end if;
  return jsonb_build_object(
    'orders', coalesce((select jsonb_agg(private.order_as_json(o.id, false) order by o.created_at desc) from (select id, created_at from public.orders order by created_at desc limit 100) o), '[]'::jsonb),
    'inventory', coalesce((select jsonb_agg(jsonb_build_object('sku', v.sku, 'sizeMl', v.size_ml, 'quantity', i.quantity_available, 'version', i.version) order by v.size_ml) from public.variants v join public.inventory i on i.variant_id = v.id), '[]'::jsonb)
  );
end;
$$;

create or replace function public.seller_update_status(p_api_secret text, p_token text, p_order_number text, p_new_status text, p_version integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare current_order public.orders%rowtype; item record;
begin
  perform private.assert_api_secret(p_api_secret);
  if not private.session_is_valid(p_token) then raise exception 'YUVA_UNAUTHORIZED'; end if;
  select * into current_order from public.orders where order_number = upper(trim(p_order_number)) for update;
  if not found then raise exception 'YUVA_NOT_FOUND'; end if;
  if current_order.version <> p_version then raise exception 'YUVA_CONFLICT'; end if;
  if not (
    (current_order.status = 'Confirmed' and p_new_status in ('Packed','Cancelled')) or
    (current_order.status = 'Packed' and p_new_status in ('Shipped','Cancelled')) or
    (current_order.status = 'Shipped' and p_new_status = 'Out for delivery') or
    (current_order.status = 'Out for delivery' and p_new_status = 'Delivered')
  ) then raise exception 'YUVA_INVALID_TRANSITION'; end if;
  update public.orders set status = p_new_status, version = version + 1, updated_at = now() where id = current_order.id;
  insert into public.order_status_history (order_id, status) values (current_order.id, p_new_status);
  if p_new_status = 'Cancelled' then
    for item in select variant_id, quantity from public.order_items where order_id = current_order.id loop
      update public.inventory set quantity_available = quantity_available + item.quantity, version = version + 1, updated_at = now() where variant_id = item.variant_id;
      insert into public.stock_movements (variant_id, order_id, delta, reason) values (item.variant_id, current_order.id, item.quantity, 'cancellation');
    end loop;
  end if;
  return private.order_as_json(current_order.id, false);
end;
$$;

create or replace function public.seller_update_inventory(p_api_secret text, p_token text, p_sku text, p_quantity integer, p_version integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare target record; delta_value integer;
begin
  perform private.assert_api_secret(p_api_secret);
  if not private.session_is_valid(p_token) then raise exception 'YUVA_UNAUTHORIZED'; end if;
  if p_quantity < 0 then raise exception 'YUVA_INVALID_INVENTORY'; end if;
  select v.id, v.sku, v.size_ml, i.quantity_available, i.version into target from public.variants v join public.inventory i on i.variant_id = v.id where v.sku = p_sku for update of i;
  if not found then raise exception 'YUVA_NOT_FOUND'; end if;
  if target.version <> p_version then raise exception 'YUVA_CONFLICT'; end if;
  delta_value := p_quantity - target.quantity_available;
  update public.inventory set quantity_available = p_quantity, version = version + 1, updated_at = now() where variant_id = target.id;
  if delta_value <> 0 then insert into public.stock_movements (variant_id, delta, reason) values (target.id, delta_value, 'manual_adjustment'); end if;
  return jsonb_build_object('sku', target.sku, 'sizeMl', target.size_ml, 'quantity', p_quantity, 'version', target.version + 1);
end;
$$;

create or replace function private.prevent_history_mutation()
returns trigger language plpgsql set search_path = '' as $$ begin raise exception 'Order history is append-only'; end; $$;

create trigger order_status_history_append_only before update or delete on public.order_status_history for each row execute function private.prevent_history_mutation();
create trigger stock_movements_append_only before update or delete on public.stock_movements for each row execute function private.prevent_history_mutation();

revoke all on function public.get_catalogue() from public;
revoke all on function public.health_check(text) from public;
revoke all on function public.create_order(text, uuid, jsonb, jsonb, text, boolean) from public;
revoke all on function public.track_order(text, text, text, text) from public;
revoke all on function public.seller_login(text, text, text, text) from public;
revoke all on function public.seller_session_valid(text, text) from public;
revoke all on function public.seller_logout(text, text) from public;
revoke all on function public.seller_dashboard(text, text) from public;
revoke all on function public.seller_update_status(text, text, text, text, integer) from public;
revoke all on function public.seller_update_inventory(text, text, text, integer, integer) from public;

grant execute on function public.get_catalogue() to anon, authenticated;
grant execute on function public.health_check(text) to anon, authenticated;
grant execute on function public.create_order(text, uuid, jsonb, jsonb, text, boolean) to anon, authenticated;
grant execute on function public.track_order(text, text, text, text) to anon, authenticated;
grant execute on function public.seller_login(text, text, text, text) to anon, authenticated;
grant execute on function public.seller_session_valid(text, text) to anon, authenticated;
grant execute on function public.seller_logout(text, text) to anon, authenticated;
grant execute on function public.seller_dashboard(text, text) to anon, authenticated;
grant execute on function public.seller_update_status(text, text, text, text, integer) to anon, authenticated;
grant execute on function public.seller_update_inventory(text, text, text, integer, integer) to anon, authenticated;

comment on schema private is 'Never expose this schema through the Supabase Data API.';
comment on table public.orders is 'Guest COD order snapshots; direct client access is denied by RLS.';
