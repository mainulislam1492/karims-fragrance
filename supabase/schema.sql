-- Karim's Fragrance — run once in the Supabase SQL editor.
create extension if not exists pgcrypto;

-- ───────── Tables ─────────
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  phone text,
  avatar_url text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order int not null default 0
);

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  brand text not null default 'Karim''s Fragrance',
  concentration text,
  notes text[] not null default '{}',
  images text[] not null default '{}',
  category_id uuid references categories on delete set null,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  size_ml int not null check (size_ml > 0),
  price int not null check (price >= 0),
  stock int not null default 0 check (stock >= 0),
  unique (product_id, size_ml)
);

create table cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  variant_id uuid not null references product_variants on delete cascade,
  quantity int not null check (quantity between 1 and 10),
  unique (user_id, variant_id)
);

create table favorites (
  user_id uuid not null references auth.users on delete cascade,
  product_id uuid not null references products on delete cascade,
  primary key (user_id, product_id)
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

create sequence order_seq;
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique default ('KF-' || to_char(now(), 'YYMMDD') || '-' || lpad(nextval('order_seq')::text, 4, '0')),
  user_id uuid not null references auth.users on delete restrict,
  payment_method text not null check (payment_method in ('bkash','cod')),
  status text not null check (status in ('Pending','Paid','Confirmed','Processing','Shipped','Delivered','Cancelled')),
  payment_status text not null check (payment_status in ('pending','paid','cod_unpaid','cod_paid')),
  total int not null default 0,
  name text not null, phone text not null, address text not null, city text not null, note text,
  stock_deducted boolean not null default false,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  variant_id uuid references product_variants on delete set null,
  product_name text not null,
  size_ml int not null,
  unit_price int not null,
  quantity int not null check (quantity > 0)
);

create table bkash_transactions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  payment_id text not null unique,
  trx_id text,
  amount numeric(12,2) not null,
  currency text not null default 'BDT',
  status text not null default 'initiated' check (status in ('initiated','completed','failed','cancelled')),
  raw jsonb,
  created_at timestamptz not null default now()
);

create table cod_records (
  order_id uuid primary key references orders on delete cascade,
  name text not null, phone text not null, address text not null, city text not null,
  product_summary text not null, quantity_total int not null, price int not null,
  created_at timestamptz not null default now()
);

create table site_settings (key text primary key, value text not null default '');

create index on orders (user_id, created_at desc);
create index on orders (status, payment_method);
create index on order_items (order_id);
create index on products (is_visible, created_at desc);
create index on product_variants (product_id);

-- ───────── Catalog caps (50 products, 15 categories) ─────────
create function cap_products() returns trigger language plpgsql as $$
begin
  if (select count(*) from products) >= 50 then raise exception 'Catalog is limited to 50 products'; end if;
  return new;
end $$;
create trigger products_cap before insert on products for each row execute function cap_products();

create function cap_categories() returns trigger language plpgsql as $$
begin
  if (select count(*) from categories) >= 15 then raise exception 'Limited to 15 categories'; end if;
  return new;
end $$;
create trigger categories_cap before insert on categories for each row execute function cap_categories();

-- ───────── Auth helpers ─────────
create function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;

-- Every sign-up is a customer. Admin is only created by scripts/seed-admin.mjs.
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, phone, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
          new.raw_user_meta_data->>'phone', new.raw_user_meta_data->>'avatar_url');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create view product_stats with (security_invoker = true) as
  select product_id, round(avg(rating)::numeric, 1) as avg_rating, count(*)::int as review_count from reviews group by product_id;

-- ───────── Order functions (service role only unless noted) ─────────
create function create_order(p_user uuid, p_method text, p_name text, p_phone text, p_address text, p_city text, p_note text, p_items jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_order uuid; v_total int := 0; it jsonb; v record; qty int; v_summary text := ''; v_qty int := 0;
begin
  if p_method not in ('bkash','cod') then raise exception 'Invalid payment method'; end if;
  if p_items is null or jsonb_array_length(p_items) = 0 then raise exception 'No items to order'; end if;
  insert into orders (user_id, payment_method, status, payment_status, name, phone, address, city, note, expires_at)
  values (p_user, p_method,
          case when p_method = 'cod' then 'Confirmed' else 'Pending' end,
          case when p_method = 'cod' then 'cod_unpaid' else 'pending' end,
          p_name, p_phone, p_address, p_city, p_note,
          case when p_method = 'bkash' then now() + interval '30 minutes' end)
  returning id into v_order;
  for it in select * from jsonb_array_elements(p_items) loop
    qty := (it->>'quantity')::int;
    select pv.id, pv.price, pv.size_ml, pv.stock, p.name as pname, p.is_visible into v
      from product_variants pv join products p on p.id = pv.product_id
      where pv.id = (it->>'variant_id')::uuid for update of pv;
    if not found or not v.is_visible then raise exception 'An item in your order is no longer available'; end if;
    if qty < 1 or qty > 10 or v.stock < qty then raise exception 'Not enough stock for % (% ml)', v.pname, v.size_ml; end if;
    if p_method = 'cod' then update product_variants set stock = stock - qty where id = v.id; end if;
    insert into order_items (order_id, variant_id, product_name, size_ml, unit_price, quantity)
      values (v_order, v.id, v.pname, v.size_ml, v.price, qty);
    v_total := v_total + v.price * qty; v_qty := v_qty + qty;
    v_summary := v_summary || case when v_summary = '' then '' else '; ' end || v.pname || ' ' || v.size_ml || 'ml x' || qty;
  end loop;
  update orders set total = v_total, stock_deducted = (p_method = 'cod') where id = v_order;
  if p_method = 'cod' then
    insert into cod_records (order_id, name, phone, address, city, product_summary, quantity_total, price)
      values (v_order, p_name, p_phone, p_address, p_city, v_summary, v_qty, v_total);
  end if;
  return v_order;
end $$;

-- Idempotent: duplicate callbacks / repeated Pay Again attempts cannot double-apply.
create function mark_order_paid(p_order uuid, p_payment_id text, p_trx_id text, p_amount numeric, p_raw jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare o orders;
begin
  select * into o from orders where id = p_order for update;
  if not found then return 'not_found'; end if;
  if o.payment_status = 'paid' then return 'already_paid'; end if;
  if o.status = 'Cancelled' then
    update bkash_transactions set status = 'completed', trx_id = p_trx_id, raw = p_raw where payment_id = p_payment_id;
    return 'cancelled_needs_refund';
  end if;
  if p_amount <> o.total then return 'amount_mismatch'; end if;
  update product_variants pv set stock = greatest(pv.stock - oi.quantity, 0)
    from order_items oi where oi.order_id = o.id and oi.variant_id = pv.id;
  update orders set status = 'Paid', payment_status = 'paid', stock_deducted = true, expires_at = null where id = o.id;
  update bkash_transactions set status = 'completed', trx_id = p_trx_id, raw = p_raw where payment_id = p_payment_id;
  return 'paid';
end $$;

create function expire_stale_orders() returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update orders set status = 'Cancelled'
    where payment_method = 'bkash' and payment_status = 'pending' and status = 'Pending' and expires_at < now();
  get diagnostics n = row_count;
  return n;
end $$;

-- Admin only (checked inside): update delivery progress, restoring stock on cancel.
create function admin_set_order_status(p_order uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
declare o orders;
begin
  if not is_admin() then raise exception 'Not allowed'; end if;
  if p_status not in ('Processing','Shipped','Delivered','Cancelled') then raise exception 'Invalid status'; end if;
  select * into o from orders where id = p_order for update;
  if not found then raise exception 'Order not found'; end if;
  if o.status = 'Cancelled' then raise exception 'Order is already cancelled'; end if;
  if p_status = 'Cancelled' and o.stock_deducted then
    update product_variants pv set stock = pv.stock + oi.quantity
      from order_items oi where oi.order_id = o.id and oi.variant_id = pv.id;
    update orders set stock_deducted = false where id = o.id;
  end if;
  update orders set status = p_status,
    payment_status = case when p_status = 'Delivered' and payment_method = 'cod' then 'cod_paid' else payment_status end
    where id = p_order;
end $$;

revoke execute on function create_order, mark_order_paid, expire_stale_orders from public, anon, authenticated;
grant execute on function create_order, mark_order_paid, expire_stale_orders to service_role;
revoke execute on function admin_set_order_status from public, anon;
grant execute on function admin_set_order_status to authenticated;

-- ───────── Row Level Security ─────────
alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table cart_items enable row level security;
alter table favorites enable row level security;
alter table reviews enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table bkash_transactions enable row level security;
alter table cod_records enable row level security;
alter table site_settings enable row level security;

create policy "profiles read own or admin" on profiles for select using (id = auth.uid() or is_admin());
create policy "profiles update own" on profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on profiles from authenticated, anon;
grant update (full_name, phone, avatar_url) on profiles to authenticated;

create policy "categories public read" on categories for select using (true);
create policy "categories admin write" on categories for all using (is_admin()) with check (is_admin());
create policy "products public read" on products for select using (is_visible or is_admin());
create policy "products admin write" on products for all using (is_admin()) with check (is_admin());
create policy "variants public read" on product_variants for select using (
  exists (select 1 from products p where p.id = product_id and (p.is_visible or is_admin())));
create policy "variants admin write" on product_variants for all using (is_admin()) with check (is_admin());
create policy "settings public read" on site_settings for select using (true);
create policy "settings admin write" on site_settings for all using (is_admin()) with check (is_admin());

create policy "cart own" on cart_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "favorites own" on favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "reviews public read" on reviews for select using (true);
create policy "reviews insert own" on reviews for insert with check (user_id = auth.uid());
create policy "reviews update own" on reviews for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "reviews delete own or admin" on reviews for delete using (user_id = auth.uid() or is_admin());

create policy "orders read own or admin" on orders for select using (user_id = auth.uid() or is_admin());
create policy "order items read" on order_items for select using (
  exists (select 1 from orders o where o.id = order_id and (o.user_id = auth.uid() or is_admin())));
create policy "bkash admin read" on bkash_transactions for select using (is_admin());
create policy "cod read" on cod_records for select using (
  exists (select 1 from orders o where o.id = order_id and (o.user_id = auth.uid() or is_admin())));
-- No insert/update policies on orders, items, payments: they are written only through the functions above.

-- ───────── Storage ─────────
insert into storage.buckets (id, name, public) values ('products', 'products', true), ('avatars', 'avatars', true)
  on conflict (id) do nothing;
-- Public read is automatic for public buckets; uploads go through server actions with the service role.

-- ───────── Starter content ─────────
insert into categories (name, slug, sort_order) values
  ('Woody','woody',1),('Floral','floral',2),('Oud','oud',3),('Fresh','fresh',4),('Attar','attar',5),
  ('Men','men',6),('Women','women',7),('Unisex','unisex',8);
insert into site_settings (key, value) values
  ('brand_story', 'Karim''s Fragrance is a boutique perfume house. Every bottle in our collection is chosen by hand and sold directly by its owner.'),
  ('facebook_url', ''), ('instagram_url', ''), ('whatsapp_url', ''),
  ('developer_credits', 'Website developed by your developer name here.');
