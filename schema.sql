-- آمن لإعادة التشغيل. شغّله كاملاً في Supabase > SQL Editor
create table if not exists warehouses(id bigserial primary key, name text not null, code text not null unique);
create table if not exists categories(id bigserial primary key, warehouse_id bigint references warehouses(id) on delete cascade, parent_id bigint references categories(id) on delete cascade, name text not null, code text not null);
create table if not exists items(id bigserial primary key, code text unique, code_seq int default 1, name text not null, category_id bigint references categories(id) on delete cascade, warehouse_id bigint references warehouses(id), unit text default 'قطعة', units_per_pack int default 1, buy_price numeric default 0, sell_pack numeric default 0, sell_unit numeric default 0, stock_base bigint default 0);
create table if not exists suppliers(id bigserial primary key, name text not null, code text, phone text, industry text);
create table if not exists purchases(id bigserial primary key, supplier_id bigint references suppliers(id), item_id bigint references items(id), qty int, unit_price numeric, total numeric, created_at timestamptz default now());
create table if not exists customers(id bigserial primary key, name text not null, code text, phone text, trade text, location text);
create table if not exists reps(id bigserial primary key, name text not null, code text, vehicle text);
create table if not exists invoices(id bigserial primary key, code text, rep_id bigint references reps(id), customer_id bigint references customers(id), total numeric, discount numeric default 0, pay_method text, lines jsonb, created_at timestamptz default now());
alter table invoices add column if not exists emp_name text;
create table if not exists treasury(id bigserial primary key, kind text, amount numeric, note text, ref text, created_at timestamptz default now());
create table if not exists settings(id int primary key default 1, company text default 'شركتي', discount_on boolean default false, discount_type text default 'percent');
alter table settings add column if not exists print_size text default '80';
insert into settings(id) values(1) on conflict do nothing;
create table if not exists employees(id bigserial primary key, code text unique not null, name text not null, pass_hash text not null, role text default 'rep', perms text[] default '{}', active boolean default true);
create table if not exists shifts(id bigserial primary key, emp_id bigint references employees(id) on delete cascade, day int, from_t text, to_t text);
create table if not exists attendance(id bigserial primary key, emp_id bigint references employees(id) on delete cascade, kind text, created_at timestamptz default now());
-- المدير الأول: الكود admin وكلمة المرور admin123 (غيّرها بعد أول دخول)
insert into employees(code,name,pass_hash,role) values('admin','المدير','240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9','admin') on conflict(code) do nothing;
-- ===== الإصدار 3: الخزائن وفواتير المشتريات والطلبات =====
alter table employees add column if not exists vehicle text;
create table if not exists treasuries(id bigserial primary key, name text not null, kind text default 'sub', owner_emp bigint references employees(id) on delete set null);
insert into treasuries(name,kind) select 'الخزينة الرئيسية','main' where not exists(select 1 from treasuries where kind='main');
alter table treasury add column if not exists treasury_id bigint references treasuries(id) on delete set null;
alter table treasury add column if not exists doc text;
update treasury set treasury_id=(select id from treasuries where kind='main' limit 1) where treasury_id is null;
alter table invoices add column if not exists treasury_id bigint;
alter table invoices add column if not exists emp_id bigint;
create table if not exists purchase_invoices(id bigserial primary key, code text, supplier_id bigint references suppliers(id) on delete set null, total numeric, treasury_id bigint, emp_name text, lines jsonb, created_at timestamptz default now());
create table if not exists requests(id bigserial primary key, kind text, treasury_id bigint references treasuries(id) on delete cascade, amount numeric, note text, status text default 'pending', emp_id bigint, emp_name text, created_at timestamptz default now());
create table if not exists shift_templates(id bigserial primary key, name text not null, days jsonb default '[]');
create table if not exists shift_assign(id bigserial primary key, template_id bigint references shift_templates(id) on delete cascade, emp_id bigint references employees(id) on delete cascade, from_d date, to_d date);
-- ===== الإصدار 4: مخزون موردي المبيعات والطلبات والتقارير =====
create table if not exists rep_stock(id bigserial primary key, emp_id bigint references employees(id) on delete cascade, item_id bigint references items(id) on delete cascade, qty_base bigint default 0, unique(emp_id,item_id));
create table if not exists rep_moves(id bigserial primary key, emp_id bigint references employees(id) on delete cascade, emp_name text, kind text, item_id bigint, item_name text, unit text, qty_base bigint, val_buy numeric default 0, val_sell numeric default 0, ref text, dep_req bigint, created_at timestamptz default now());
create table if not exists stock_requests(id bigserial primary key, kind text, emp_id bigint references employees(id) on delete cascade, emp_name text, lines jsonb, exp numeric default 0, status text default 'pending', created_at timestamptz default now());
alter table requests add column if not exists method text;
alter table requests add column if not exists detail jsonb;
alter table employees add column if not exists denied text[] default '{}';
insert into treasuries(name,kind) select 'خزينة التحويلات البنكية','bank' where not exists(select 1 from treasuries where kind='bank');
do $$ declare t text; begin
 foreach t in array array['warehouses','categories','items','suppliers','customers','reps','invoices','treasury','settings','employees','shifts','attendance','treasuries','purchase_invoices','requests','shift_templates','shift_assign','rep_stock','rep_moves','stock_requests'] loop
  execute format('alter table %I enable row level security',t);
  execute format('drop policy if exists open_%1$s on %1$I',t);
  execute format('create policy open_%1$s on %1$I for all using (true) with check (true)',t);
 end loop; end $$;

-- صلاحيات الوصول عبر الـ API (سبب خطأ 401 إذا كانت ناقصة)
grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;
notify pgrst, 'reload schema';

-- ===== الإصدار 5: سعر الجملة + البيع الجزئي (التقسيط) =====
alter table items add column if not exists sell_whole numeric default 0;
alter table invoices add column if not exists paid numeric;
create table if not exists payments(id bigserial primary key, invoice_id bigint references invoices(id) on delete cascade, customer_id bigint references customers(id) on delete set null, amount numeric not null, method text, treasury_id bigint, emp_id bigint, emp_name text, created_at timestamptz default now());
alter table payments enable row level security;
drop policy if exists open_payments on payments;
create policy open_payments on payments for all using (true) with check (true);
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
notify pgrst, 'reload schema';

-- ===== الإصدار 6: مرتجع المبيعات وإلغاء الفواتير =====
alter table invoices add column if not exists status text;
alter table invoices add column if not exists orig_total numeric;
create table if not exists sales_returns(id bigserial primary key, code text, invoice_id bigint references invoices(id) on delete cascade, invoice_code text, customer_id bigint, kind text, lines jsonb, amount numeric default 0, refund numeric default 0, treasury_id bigint, emp_id bigint, emp_name text, created_at timestamptz default now());
alter table sales_returns enable row level security;
drop policy if exists open_sales_returns on sales_returns;
create policy open_sales_returns on sales_returns for all using (true) with check (true);
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
notify pgrst, 'reload schema';

-- ===== الإصدار 7: المبالغ المستحقة على العملاء =====
alter table invoices add column if not exists note text;
notify pgrst, 'reload schema';

-- ===== الإصدار 8: ربط العملاء بمن سجّلهم =====
alter table customers add column if not exists emp_id bigint;
notify pgrst, 'reload schema';
