-- Chạm Việt platform schema. Apply to a new Supabase project.
-- gen_random_uuid() is built into PostgreSQL 13+; no extension setup is required.
create type public.app_role as enum ('customer','merchant','editor','support','admin');
create type public.publish_state as enum ('draft','pending_review','published','archived');
create type public.order_state as enum ('pending_payment','paid','processing','shipped','delivered','cancelled','refunded');

create table public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text check (char_length(full_name)<=120), preferred_locale text not null default 'vi' check(preferred_locale in ('vi','en','ko','ja','zh')),
 avatar_path text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.user_roles(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,role public.app_role not null,created_at timestamptz not null default now(),unique(user_id,role));
create table public.businesses(id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id),legal_name text not null,display_name text not null,registration_no text,verification_state text not null default 'pending' check(verification_state in ('pending','verified','rejected','suspended')),contact_email text,created_at timestamptz not null default now());
create table public.stores(id uuid primary key default gen_random_uuid(),business_id uuid not null references public.businesses(id) on delete cascade,slug text not null unique,name text not null,description text,latitude double precision,longitude double precision,address text,phone text,status public.publish_state not null default 'draft',verified_at timestamptz,created_at timestamptz not null default now(),check(latitude is null or latitude between -90 and 90),check(longitude is null or longitude between -180 and 180));
create table public.categories(id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('culture','product','event')),slug text not null unique,name text not null,translations jsonb not null default '{}',sort_order int not null default 0,active boolean not null default true);
create table public.locations(id uuid primary key default gen_random_uuid(),slug text not null unique,name text not null,address text,latitude double precision not null,longitude double precision not null,region text not null default 'vi',visibility public.publish_state not null default 'draft',created_at timestamptz not null default now(),check(latitude between -90 and 90),check(longitude between -180 and 180));
create table public.heritage_sites(id uuid primary key default gen_random_uuid(),slug text not null unique,name text not null,category_id uuid references public.categories(id),location_id uuid references public.locations(id),summary text,story text,opening_hours jsonb,admission_note text,cover_path text,qr_slug text unique,publish_state public.publish_state not null default 'draft',approved_by uuid references auth.users(id),published_at timestamptz,created_at timestamptz not null default now());
create table public.cultural_contents(id uuid primary key default gen_random_uuid(),site_id uuid references public.heritage_sites(id) on delete cascade,category_id uuid references public.categories(id),slug text not null unique,title text not null,body text not null,locale text not null default 'vi' check(locale in ('vi','en','ko','ja','zh')),publish_state public.publish_state not null default 'draft',created_at timestamptz not null default now());
create table public.products(id uuid primary key default gen_random_uuid(),store_id uuid not null references public.stores(id),category_id uuid references public.categories(id),slug text not null unique,name text not null,description text,price_vnd bigint not null check(price_vnd>=0),origin text,stock_count int not null default 0 check(stock_count>=0),origin_verified boolean not null default false,status public.publish_state not null default 'draft',created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.product_media(id uuid primary key default gen_random_uuid(),product_id uuid not null references public.products(id) on delete cascade,storage_path text not null,alt_text text,sort_order int not null default 0);
create table public.orders(id uuid primary key default gen_random_uuid(),customer_id uuid not null references auth.users(id),state public.order_state not null default 'pending_payment',currency text not null default 'VND' check(currency='VND'),subtotal_vnd bigint not null check(subtotal_vnd>=0),shipping_vnd bigint not null default 0 check(shipping_vnd>=0),total_vnd bigint not null check(total_vnd=subtotal_vnd+shipping_vnd),shipping_address jsonb not null,created_at timestamptz not null default now());
create table public.order_items(id uuid primary key default gen_random_uuid(),order_id uuid not null references public.orders(id) on delete cascade,product_id uuid references public.products(id),product_name_snapshot text not null,unit_price_vnd bigint not null check(unit_price_vnd>=0),quantity int not null check(quantity between 1 and 99),line_total_vnd bigint generated always as (unit_price_vnd*quantity) stored);
create table public.payments(id uuid primary key default gen_random_uuid(),order_id uuid not null references public.orders(id),provider text not null check(provider in ('vnpay','momo')),provider_ref text unique,status text not null check(status in ('created','pending','succeeded','failed','refunded')),amount_vnd bigint not null check(amount_vnd>=0),verified_at timestamptz,created_at timestamptz not null default now());
create table public.exhibitions(id uuid primary key default gen_random_uuid(),slug text not null unique,title text not null,description text,venue_location_id uuid references public.locations(id),starts_at timestamptz,ends_at timestamptz,organizer text,status public.publish_state not null default 'draft',created_at timestamptz not null default now(),check(ends_at is null or starts_at is null or ends_at>starts_at));
create table public.events(id uuid primary key default gen_random_uuid(),exhibition_id uuid references public.exhibitions(id) on delete set null,slug text not null unique,title text not null,description text,location_id uuid references public.locations(id),starts_at timestamptz,ends_at timestamptz,organizer text,status public.publish_state not null default 'draft',registration_url text,created_at timestamptz not null default now(),check(ends_at is null or starts_at is null or ends_at>starts_at));
create table public.qr_codes(id uuid primary key default gen_random_uuid(),slug text not null unique,entity_type text not null check(entity_type in ('heritage_site','store','product','exhibition','event')),entity_id uuid not null,active boolean not null default true,created_by uuid references auth.users(id),created_at timestamptz not null default now(),disabled_at timestamptz);
create table public.advertisements(id uuid primary key default gen_random_uuid(),business_id uuid not null references public.businesses(id),title text not null,creative_path text,target_url text,region text,starts_at timestamptz,ends_at timestamptz,status public.publish_state not null default 'draft',created_at timestamptz not null default now());
create table public.campaigns(id uuid primary key default gen_random_uuid(),advertisement_id uuid not null references public.advertisements(id) on delete cascade,budget_vnd bigint not null check(budget_vnd>=0),impressions bigint not null default 0,clicks bigint not null default 0,qr_scans bigint not null default 0,created_at timestamptz not null default now());
create table public.reviews(id uuid primary key default gen_random_uuid(),author_id uuid not null references auth.users(id),product_id uuid references public.products(id),site_id uuid references public.heritage_sites(id),rating smallint not null check(rating between 1 and 5),body text,moderation_state text not null default 'pending' check(moderation_state in ('pending','approved','rejected')),created_at timestamptz not null default now(),check((product_id is null)<>(site_id is null)));
create table public.favorites(user_id uuid not null references auth.users(id) on delete cascade,entity_type text not null,entity_id uuid not null,created_at timestamptz not null default now(),primary key(user_id,entity_type,entity_id));
create table public.loyalty_points(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),delta int not null,reason text not null,source_qr uuid references public.qr_codes(id),created_at timestamptz not null default now());
create table public.rewards(id uuid primary key default gen_random_uuid(),title text not null,points_cost int not null check(points_cost>0),inventory int not null default 0 check(inventory>=0),active boolean not null default false,created_at timestamptz not null default now());
create table public.subscriptions(id uuid primary key default gen_random_uuid(),business_id uuid not null references public.businesses(id),tier text not null check(tier in ('free','basic','pro','enterprise')),price_vnd bigint not null check(price_vnd>=0),starts_at timestamptz not null,ends_at timestamptz,status text not null default 'pending',created_at timestamptz not null default now());
create table public.notifications(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,title text not null,body text not null,read_at timestamptz,created_at timestamptz not null default now());
create table public.translations(id uuid primary key default gen_random_uuid(),entity_type text not null,entity_id uuid not null,field_key text not null,locale text not null check(locale in ('vi','en','ko','ja','zh')),value text not null,reviewed_by uuid references auth.users(id),reviewed_at timestamptz,unique(entity_type,entity_id,field_key,locale));
create table public.analytics(id uuid primary key default gen_random_uuid(),event_name text not null,entity_type text,entity_id uuid,region text,session_hash text,created_at timestamptz not null default now());
create table public.audit_logs(id uuid primary key default gen_random_uuid(),actor_id uuid references auth.users(id),action text not null,entity_type text not null,entity_id uuid,metadata jsonb not null default '{}',created_at timestamptz not null default now());

create index locations_geo_idx on public.locations(latitude,longitude);
create index sites_public_idx on public.heritage_sites(publish_state,category_id);
create index products_public_idx on public.products(status,category_id,store_id);
create index events_dates_idx on public.events(starts_at,ends_at,status);
create index orders_customer_idx on public.orders(customer_id,created_at desc);
create index reviews_target_idx on public.reviews(product_id,site_id,moderation_state);
create index notifications_user_idx on public.notifications(user_id,created_at desc);
create index translations_lookup_idx on public.translations(entity_type,entity_id,locale);

create or replace function public.has_role(required public.app_role) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.user_roles where user_id=auth.uid() and role=required) $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select public.has_role('admin') $$;
create or replace function public.owns_business(bid uuid) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.businesses where id=bid and owner_id=auth.uid()) $$;
create or replace function public.create_profile_for_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.profiles(id,full_name) values(new.id,coalesce(new.raw_user_meta_data->>'full_name','')); return new; end $$;
create trigger auth_user_profile after insert on auth.users for each row execute function public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.businesses enable row level security;
alter table public.stores enable row level security;
alter table public.categories enable row level security;
alter table public.locations enable row level security;
alter table public.heritage_sites enable row level security;
alter table public.cultural_contents enable row level security;
alter table public.products enable row level security;
alter table public.product_media enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.exhibitions enable row level security;
alter table public.events enable row level security;
alter table public.qr_codes enable row level security;
alter table public.advertisements enable row level security;
alter table public.campaigns enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.loyalty_points enable row level security;
alter table public.rewards enable row level security;
alter table public.subscriptions enable row level security;
alter table public.notifications enable row level security;
alter table public.translations enable row level security;
alter table public.analytics enable row level security;
alter table public.audit_logs enable row level security;

create policy profile_read_self on public.profiles for select to authenticated using(id=auth.uid() or public.is_admin());
create policy profile_update_self on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy roles_read_self on public.user_roles for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy businesses_owner_read on public.businesses for select to authenticated using(owner_id=auth.uid() or public.is_admin());
create policy businesses_owner_create on public.businesses for insert to authenticated with check(owner_id=auth.uid() and verification_state='pending');
-- Owners cannot mark themselves verified or alter verification state from the client.
create policy stores_public_read on public.stores for select to anon,authenticated using(status='published' or (auth.uid() is not null and (public.owns_business(business_id) or public.is_admin())));
create policy stores_owner_write on public.stores for all to authenticated using(public.owns_business(business_id) or public.is_admin()) with check((public.owns_business(business_id) and status in ('draft','pending_review')) or public.is_admin());
create policy categories_public_read on public.categories for select to anon,authenticated using(active or public.is_admin());
create policy locations_public_read on public.locations for select to anon,authenticated using(visibility='published' or public.is_admin());
create policy sites_public_read on public.heritage_sites for select to anon,authenticated using(publish_state='published' or public.is_admin());
create policy sites_editor_write on public.heritage_sites for all to authenticated using(public.has_role('editor') or public.is_admin()) with check(public.has_role('editor') or public.is_admin());
create policy culture_public_read on public.cultural_contents for select to anon,authenticated using(publish_state='published' or public.is_admin());
create policy product_public_read on public.products for select to anon,authenticated using(status='published' or public.is_admin() or exists(select 1 from public.stores s where s.id=store_id and public.owns_business(s.business_id)));
create policy product_owner_write on public.products for all to authenticated using(public.is_admin() or exists(select 1 from public.stores s where s.id=store_id and public.owns_business(s.business_id))) with check(public.is_admin() or (status in ('draft','pending_review') and exists(select 1 from public.stores s where s.id=store_id and public.owns_business(s.business_id))));
create policy product_media_public_read on public.product_media for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and p.status='published'));
create policy orders_customer_read on public.orders for select to authenticated using(customer_id=auth.uid() or public.is_admin());
create policy order_items_customer_read on public.order_items for select to authenticated using(exists(select 1 from public.orders o where o.id=order_id and (o.customer_id=auth.uid() or public.is_admin())));
create policy payments_customer_read on public.payments for select to authenticated using(exists(select 1 from public.orders o where o.id=order_id and (o.customer_id=auth.uid() or public.is_admin())));
create policy exhibitions_public_read on public.exhibitions for select to anon,authenticated using(status='published' or public.is_admin());
create policy events_public_read on public.events for select to anon,authenticated using(status='published' or public.is_admin());
create policy qr_public_read on public.qr_codes for select to anon,authenticated using(active or public.is_admin());
create policy ads_public_read on public.advertisements for select to anon,authenticated using(status='published' or public.is_admin());
create policy campaigns_business_read on public.campaigns for select to authenticated using(public.is_admin() or exists(select 1 from public.advertisements a join public.businesses b on b.id=a.business_id where a.id=advertisement_id and b.owner_id=auth.uid()));
create policy reviews_public_read on public.reviews for select to anon,authenticated using(moderation_state='approved' or author_id=auth.uid() or public.is_admin());
create policy reviews_author_create on public.reviews for insert to authenticated with check(author_id=auth.uid() and moderation_state='pending');
create policy favorites_self_access on public.favorites for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy loyalty_self_read on public.loyalty_points for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy rewards_public_read on public.rewards for select to anon,authenticated using(active or public.is_admin());
create policy subscription_owner_read on public.subscriptions for select to authenticated using(public.is_admin() or public.owns_business(business_id));
create policy notification_self_access on public.notifications for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy translations_public_read on public.translations for select to anon,authenticated using(reviewed_at is not null or public.is_admin());
create policy analytics_admin_read on public.analytics for select to authenticated using(public.is_admin());
create policy audit_admin_read on public.audit_logs for select to authenticated using(public.is_admin());

insert into public.categories(kind,slug,name,translations,sort_order) values
 ('culture','heritage','Di sản','{"en":"Heritage","ko":"유산","ja":"遺産","zh":"遗产"}',1),
 ('culture','food','Ẩm thực','{"en":"Food","ko":"음식","ja":"料理","zh":"美食"}',2),
 ('culture','craft','Làng nghề','{"en":"Craft villages","ko":"공예 마을","ja":"工芸村","zh":"手工艺村"}',3),
 ('event','festival','Lễ hội','{"en":"Festivals","ko":"축제","ja":"祭り","zh":"节庆"}',4),
 ('product','local-goods','Đặc sản địa phương','{"en":"Local specialties","ko":"지역 특산품","ja":"地元の特産品","zh":"地方特产"}',5)
on conflict(slug) do nothing;

-- Public editorial place and vendor records require an editor/admin to publish after verification.
-- No sample orders, payment records, ad metrics, reviews or business identities are seeded.
