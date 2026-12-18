-- Initial schema — AGENTS.md §4. Not yet applied to any project.
-- Deny-by-default: RLS on every table; anon gets published catalogue only.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- Staff
-- ---------------------------------------------------------------------------
create type public.staff_role as enum ('owner', 'editor', 'sales');

create table public.staff_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 120),
  role public.staff_role not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Trusted role lookup from the database, never from client JWT metadata.
create or replace function public.current_staff_role()
returns public.staff_role
language sql stable security definer set search_path = '' as $$
  select sp.role from public.staff_profiles sp
  where sp.id = (select auth.uid()) and sp.active
$$;
revoke all on function public.current_staff_role() from public;
grant execute on function public.current_staff_role() to authenticated;

create or replace function public.has_staff_role(roles public.staff_role[])
returns boolean language sql stable set search_path = '' as $$
  select coalesce(public.current_staff_role() = any (roles), false)
$$;
revoke all on function public.has_staff_role(public.staff_role[]) from public;
grant execute on function public.has_staff_role(public.staff_role[]) to authenticated;

-- ---------------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------------
create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  width int not null check (width between 1 and 12000),
  height int not null check (height between 1 and 12000),
  byte_size int not null check (byte_size between 1 and 20000000),
  alt_text text not null default '' check (char_length(alt_text) <= 300),
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  uploaded_by uuid references public.staff_profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text check (char_length(description) <= 2000),
  cover_media_id uuid references public.media_assets (id),
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.occasions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 160),
  short_description text check (char_length(short_description) <= 300),
  description text check (char_length(description) <= 10000),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  featured boolean not null default false,
  sort_order int not null default 0,
  pricing_mode text not null default 'quote' check (pricing_mode in ('quote', 'from', 'fixed')),
  base_price_minor int check (base_price_minor >= 0),
  currency char(3) not null default 'INR',
  customisation_schema jsonb not null default '{}'::jsonb check (jsonb_typeof(customisation_schema) = 'object'),
  lead_time_text text check (char_length(lead_time_text) <= 200),
  seo_title text check (char_length(seo_title) <= 70),
  seo_description text check (char_length(seo_description) <= 170),
  published_at timestamptz,
  created_by uuid references public.staff_profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(short_description, '')), 'B')
  ) stored,
  -- Quote-only items carry no price; priced modes must have one.
  constraint products_pricing_consistent check (
    (pricing_mode = 'quote' and base_price_minor is null)
    or (pricing_mode in ('from', 'fixed') and base_price_minor is not null)
  ),
  constraint products_published_at check (status <> 'published' or published_at is not null)
);
create index products_listing_idx on public.products (status, category_id, sort_order);
create index products_search_idx on public.products using gin (search_vector);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique check (char_length(sku) between 1 and 64),
  label text not null check (char_length(label) between 1 and 160),
  option_values jsonb not null default '{}'::jsonb check (jsonb_typeof(option_values) = 'object'),
  price_minor int check (price_minor >= 0),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, id)
);
create index product_variants_product_idx on public.product_variants (product_id, sort_order);

create table public.product_occasions (
  product_id uuid not null references public.products (id) on delete cascade,
  occasion_id uuid not null references public.occasions (id) on delete cascade,
  primary key (product_id, occasion_id)
);
create index product_occasions_occasion_idx on public.product_occasions (occasion_id);

create table public.product_media (
  product_id uuid not null references public.products (id) on delete cascade,
  media_id uuid not null references public.media_assets (id),
  sort_order int not null default 0,
  is_cover boolean not null default false,
  primary key (product_id, media_id)
);
create unique index product_media_one_cover on public.product_media (product_id) where is_cover;
create index product_media_media_idx on public.product_media (media_id);

create table public.slug_redirects (
  old_slug text primary key check (old_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  target_product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Prevent a redirect from shadowing a live slug (avoids loops).
create or replace function public.check_slug_redirect()
returns trigger language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.products p where p.slug = new.old_slug) then
    raise exception 'old_slug % is still in use by a product', new.old_slug;
  end if;
  return new;
end $$;
create trigger slug_redirects_check before insert or update on public.slug_redirects
  for each row execute function public.check_slug_redirect();

-- ---------------------------------------------------------------------------
-- Enquiries (private)
-- ---------------------------------------------------------------------------
create type public.enquiry_status as enum
  ('new', 'contacted', 'qualified', 'quoted', 'converted', 'lost', 'spam');

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  public_reference text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  name text not null check (char_length(name) between 1 and 120),
  phone text check (char_length(phone) between 6 and 20),
  email text check (char_length(email) between 3 and 254),
  product_id uuid,
  variant_id uuid,
  product_snapshot jsonb,
  quantity int check (quantity > 0 and quantity <= 10000),
  occasion text check (char_length(occasion) <= 120),
  required_date date,
  message text not null default '' check (char_length(message) <= 4000),
  consent_at timestamptz not null,
  privacy_version text not null,
  marketing_consent_at timestamptz,
  source text check (char_length(source) <= 120),
  utm_source text check (char_length(utm_source) <= 120),
  utm_medium text check (char_length(utm_medium) <= 120),
  utm_campaign text check (char_length(utm_campaign) <= 120),
  status public.enquiry_status not null default 'new',
  assigned_to uuid references public.staff_profiles (id),
  idempotency_key uuid not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint enquiries_contact_method check (phone is not null or email is not null),
  constraint enquiries_product_fk foreign key (product_id) references public.products (id) on delete restrict,
  -- Variant must belong to the referenced product.
  constraint enquiries_variant_fk foreign key (product_id, variant_id)
    references public.product_variants (product_id, id) on delete restrict,
  constraint enquiries_variant_needs_product check (variant_id is null or product_id is not null)
);
create index enquiries_status_created_idx on public.enquiries (status, created_at desc);
create index enquiries_assigned_idx on public.enquiries (assigned_to);

create table public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries (id) on delete cascade,
  author_id uuid not null references public.staff_profiles (id),
  note text not null check (char_length(note) between 1 and 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiry_notes_enquiry_idx on public.enquiry_notes (enquiry_id);

create table public.enquiry_status_history (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries (id) on delete cascade,
  old_status public.enquiry_status,
  new_status public.enquiry_status not null,
  changed_by uuid references public.staff_profiles (id),
  changed_at timestamptz not null default now()
);
create index enquiry_status_history_enquiry_idx on public.enquiry_status_history (enquiry_id);

create or replace function public.record_enquiry_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    insert into public.enquiry_status_history (enquiry_id, old_status, new_status, changed_by)
    values (new.id, old.status, new.status, (select auth.uid()));
  end if;
  return new;
end $$;
create trigger enquiries_status_history after update of status on public.enquiries
  for each row execute function public.record_enquiry_status();

-- ---------------------------------------------------------------------------
-- Reviews, settings, audit
-- ---------------------------------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products (id) on delete set null,
  display_name text not null check (char_length(display_name) between 1 and 80),
  rating smallint check (rating between 1 and 5),
  review_text text not null check (char_length(review_text) between 1 and 2000),
  media_id uuid references public.media_assets (id),
  consent_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_published_at check (status <> 'approved' or published_at is not null)
);
create index reviews_status_idx on public.reviews (status, published_at desc);

create table public.site_settings (
  key text primary key check (key ~ '^[a-z][a-z0-9_]*$'),
  value jsonb not null,
  is_public boolean not null default false,
  updated_by uuid references public.staff_profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.staff_profiles (id),
  action text not null,
  resource_type text not null,
  resource_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['staff_profiles','media_assets','categories','occasions','products',
    'product_variants','enquiries','enquiry_notes','reviews','site_settings']
  loop
    execute format('create trigger %I_updated_at before update on public.%I
      for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['staff_profiles','media_assets','categories','occasions','products',
    'product_variants','product_occasions','product_media','slug_redirects','enquiries',
    'enquiry_notes','enquiry_status_history','reviews','site_settings','audit_events']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- Public catalogue reads
grant select on public.categories, public.occasions, public.products, public.product_variants,
  public.product_occasions, public.product_media, public.media_assets, public.reviews,
  public.site_settings, public.slug_redirects to anon, authenticated;

create policy categories_public_read on public.categories for select
  using (is_active or public.has_staff_role(array['owner','editor','sales']::public.staff_role[]));
create policy occasions_public_read on public.occasions for select
  using (is_active or public.has_staff_role(array['owner','editor','sales']::public.staff_role[]));
create policy products_public_read on public.products for select
  using (status = 'published' or public.has_staff_role(array['owner','editor','sales']::public.staff_role[]));
create policy variants_public_read on public.product_variants for select
  using (
    (is_active and exists (select 1 from public.products p where p.id = product_id and p.status = 'published'))
    or public.has_staff_role(array['owner','editor','sales']::public.staff_role[])
  );
create policy product_occasions_public_read on public.product_occasions for select
  using (
    exists (select 1 from public.products p where p.id = product_id and p.status = 'published')
    or public.has_staff_role(array['owner','editor','sales']::public.staff_role[])
  );
create policy product_media_public_read on public.product_media for select
  using (
    exists (select 1 from public.products p where p.id = product_id and p.status = 'published')
    or public.has_staff_role(array['owner','editor','sales']::public.staff_role[])
  );
create policy media_public_read on public.media_assets for select
  using (visibility = 'public' or public.has_staff_role(array['owner','editor','sales']::public.staff_role[]));
create policy reviews_public_read on public.reviews for select
  using (status = 'approved' or public.has_staff_role(array['owner','editor']::public.staff_role[]));
create policy settings_public_read on public.site_settings for select
  using (is_public or public.has_staff_role(array['owner']::public.staff_role[]));
create policy slug_redirects_public_read on public.slug_redirects for select using (true);

-- Catalogue writes: owner + editor
grant insert, update, delete on public.categories, public.occasions, public.products,
  public.product_variants, public.product_occasions, public.product_media, public.media_assets,
  public.slug_redirects, public.reviews to authenticated;

do $$
declare t text;
begin
  foreach t in array array['categories','occasions','products','product_variants',
    'product_occasions','product_media','media_assets','slug_redirects','reviews']
  loop
    execute format($p$create policy %I_editor_write on public.%I for all to authenticated
      using (public.has_staff_role(array['owner','editor']::public.staff_role[]))
      with check (public.has_staff_role(array['owner','editor']::public.staff_role[]))$p$, t, t);
  end loop;
end $$;

-- Settings: owner only
grant insert, update, delete on public.site_settings to authenticated;
create policy settings_owner_write on public.site_settings for all to authenticated
  using (public.has_staff_role(array['owner']::public.staff_role[]))
  with check (public.has_staff_role(array['owner']::public.staff_role[]));

-- Staff profiles: staff read own; owner manages all
grant select, insert, update on public.staff_profiles to authenticated;
create policy staff_read on public.staff_profiles for select to authenticated
  using (id = (select auth.uid()) or public.has_staff_role(array['owner']::public.staff_role[]));
create policy staff_owner_write on public.staff_profiles for all to authenticated
  using (public.has_staff_role(array['owner']::public.staff_role[]))
  with check (public.has_staff_role(array['owner']::public.staff_role[]));

-- Enquiries: no anon access. Intake goes through the server-only API route.
-- Owner sees all; sales sees assigned only.
grant select, update on public.enquiries to authenticated;
create policy enquiries_owner_all on public.enquiries for select to authenticated
  using (public.has_staff_role(array['owner']::public.staff_role[]));
create policy enquiries_sales_assigned on public.enquiries for select to authenticated
  using (public.has_staff_role(array['sales']::public.staff_role[]) and assigned_to = (select auth.uid()));
create policy enquiries_owner_update on public.enquiries for update to authenticated
  using (public.has_staff_role(array['owner']::public.staff_role[]))
  with check (public.has_staff_role(array['owner']::public.staff_role[]));
create policy enquiries_sales_update on public.enquiries for update to authenticated
  using (public.has_staff_role(array['sales']::public.staff_role[]) and assigned_to = (select auth.uid()))
  with check (public.has_staff_role(array['sales']::public.staff_role[]) and assigned_to = (select auth.uid()));

grant select, insert on public.enquiry_notes to authenticated;
create policy notes_read on public.enquiry_notes for select to authenticated
  using (exists (select 1 from public.enquiries e where e.id = enquiry_id));  -- inherits enquiry RLS
create policy notes_insert on public.enquiry_notes for insert to authenticated
  with check (author_id = (select auth.uid())
    and exists (select 1 from public.enquiries e where e.id = enquiry_id));

grant select on public.enquiry_status_history to authenticated;
create policy history_read on public.enquiry_status_history for select to authenticated
  using (exists (select 1 from public.enquiries e where e.id = enquiry_id));

-- Audit: owner read only; writes via server/security-definer paths. Append-only.
grant select on public.audit_events to authenticated;
create policy audit_owner_read on public.audit_events for select to authenticated
  using (public.has_staff_role(array['owner']::public.staff_role[]));
