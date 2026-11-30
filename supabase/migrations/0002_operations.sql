-- Operational extension. Sensitive state changes (verification, orders, payments,
-- QR rewards, campaign metrics) are server/service-role only unless a narrow policy exists.
create table public.business_members(
 business_id uuid not null references public.businesses(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 member_role text not null check(member_role in ('owner','manager','catalog_editor','fulfillment')),
 approved_at timestamptz, created_at timestamptz not null default now(),
 primary key(business_id,user_id)
);
create table public.business_documents(
 id uuid primary key default gen_random_uuid(),business_id uuid not null references public.businesses(id) on delete cascade,
 storage_path text not null,document_kind text not null,review_state text not null default 'pending' check(review_state in ('pending','accepted','rejected')),
 uploaded_at timestamptz not null default now(),reviewed_at timestamptz
);
create table public.shipping_methods(
 id uuid primary key default gen_random_uuid(),business_id uuid references public.businesses(id) on delete cascade,
 code text not null,name text not null,price_vnd bigint not null check(price_vnd>=0),active boolean not null default false,
 created_at timestamptz not null default now(),unique(business_id,code)
);
create table public.discount_coupons(
 id uuid primary key default gen_random_uuid(),business_id uuid not null references public.businesses(id) on delete cascade,
 code text not null,discount_kind text not null check(discount_kind in ('fixed_vnd','percent')),
 discount_value bigint not null check(discount_value>0),minimum_order_vnd bigint not null default 0 check(minimum_order_vnd>=0),
 starts_at timestamptz,ends_at timestamptz,redemption_limit int check(redemption_limit is null or redemption_limit>0),
 enabled boolean not null default false,created_at timestamptz not null default now(),unique(business_id,code),check(ends_at is null or starts_at is null or ends_at>starts_at),check(discount_kind<>'percent' or discount_value<=100)
);
create table public.order_status_history(
 id uuid primary key default gen_random_uuid(),order_id uuid not null references public.orders(id) on delete cascade,
 old_state public.order_state,new_state public.order_state not null,actor_id uuid references auth.users(id),note text,
 created_at timestamptz not null default now()
);
create table public.event_booths(
 id uuid primary key default gen_random_uuid(),event_id uuid not null references public.events(id) on delete cascade,
 business_id uuid references public.businesses(id),name text not null,booth_code text,product_scope text,
 domestic_or_imported text check(domestic_or_imported in ('domestic','international')),
 review_state text not null default 'pending' check(review_state in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create table public.event_registrations(
 id uuid primary key default gen_random_uuid(),event_id uuid not null references public.events(id),attendee_id uuid not null references auth.users(id),
 state text not null default 'pending' check(state in ('pending','confirmed','cancelled')),
 created_at timestamptz not null default now(),unique(event_id,attendee_id)
);
create table public.qr_scan_claims(
 id uuid primary key default gen_random_uuid(),qr_id uuid not null references public.qr_codes(id),user_id uuid references auth.users(id),
 device_hash text,claim_state text not null default 'pending_review' check(claim_state in ('pending_review','approved','rejected')),
 idempotency_key text not null unique,reviewed_at timestamptz,created_at timestamptz not null default now()
);
create table public.loyalty_redemptions(
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),reward_id uuid not null references public.rewards(id),
 points_spent int not null check(points_spent>0),state text not null default 'pending' check(state in ('pending','fulfilled','cancelled')),
 created_at timestamptz not null default now()
);
create table public.platform_plans(
 id uuid primary key default gen_random_uuid(),code text not null unique,name text not null,price_vnd bigint not null check(price_vnd>=0),
 commission_bps int not null default 0 check(commission_bps between 0 and 10000),features jsonb not null default '{}',
 active boolean not null default false,starts_at timestamptz,ends_at timestamptz,created_at timestamptz not null default now()
);
create table public.platform_settings(
 setting_key text primary key,setting_value jsonb not null,updated_by uuid references auth.users(id),updated_at timestamptz not null default now()
);
create table public.invoices(
 id uuid primary key default gen_random_uuid(),business_id uuid not null references public.businesses(id),subscription_id uuid references public.subscriptions(id),
 order_id uuid references public.orders(id),invoice_no text not null unique,amount_vnd bigint not null check(amount_vnd>=0),
 status text not null default 'draft' check(status in ('draft','issued','paid','void','refunded')),
 issued_at timestamptz,paid_at timestamptz,created_at timestamptz not null default now()
);
create table public.ad_metrics(
 campaign_id uuid not null references public.campaigns(id) on delete cascade,period_start date not null,
 impressions bigint not null default 0 check(impressions>=0),clicks bigint not null default 0 check(clicks>=0),qr_scans bigint not null default 0 check(qr_scans>=0),
 store_visits bigint not null default 0 check(store_visits>=0),created_at timestamptz not null default now(),primary key(campaign_id,period_start)
);
create table public.support_tickets(
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),order_id uuid references public.orders(id),
 subject text not null check(char_length(subject) between 3 and 180),message text not null check(char_length(message) between 5 and 10000),
 status text not null default 'open' check(status in ('open','in_progress','resolved','closed')),created_at timestamptz not null default now()
);

create index business_members_user_idx on public.business_members(user_id);
create index event_booths_event_idx on public.event_booths(event_id,review_state);
create index event_registrations_user_idx on public.event_registrations(attendee_id,created_at desc);
create index qr_claims_daily_idx on public.qr_scan_claims(user_id,created_at desc);
create index invoices_business_idx on public.invoices(business_id,created_at desc);
create index support_tickets_user_idx on public.support_tickets(user_id,created_at desc);

alter table public.business_members enable row level security;
alter table public.business_documents enable row level security;
alter table public.shipping_methods enable row level security;
alter table public.discount_coupons enable row level security;
alter table public.order_status_history enable row level security;
alter table public.event_booths enable row level security;
alter table public.event_registrations enable row level security;
alter table public.qr_scan_claims enable row level security;
alter table public.loyalty_redemptions enable row level security;
alter table public.platform_plans enable row level security;
alter table public.platform_settings enable row level security;
alter table public.invoices enable row level security;
alter table public.ad_metrics enable row level security;
alter table public.support_tickets enable row level security;

create policy business_members_self_read on public.business_members for select to authenticated using(user_id=auth.uid() or public.owns_business(business_id) or public.is_admin());
create policy business_docs_owner_read on public.business_documents for select to authenticated using(public.owns_business(business_id) or public.is_admin());
create policy shipping_active_read on public.shipping_methods for select to anon,authenticated using(active or (auth.uid() is not null and (public.owns_business(business_id) or public.is_admin())));
create policy coupons_active_read on public.discount_coupons for select to anon,authenticated using((enabled and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now())) or public.is_admin());
create policy order_history_customer_read on public.order_status_history for select to authenticated using(exists(select 1 from public.orders o where o.id=order_id and (o.customer_id=auth.uid() or public.is_admin())));
create policy event_booths_public_read on public.event_booths for select to anon,authenticated using(review_state='approved' or public.is_admin() or (auth.uid() is not null and business_id is not null and public.owns_business(business_id)));
create policy event_registrations_self_read on public.event_registrations for select to authenticated using(attendee_id=auth.uid() or public.is_admin());
create policy loyalty_redemptions_self_read on public.loyalty_redemptions for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy plans_active_read on public.platform_plans for select to anon,authenticated using(active or public.is_admin());
create policy settings_admin_read on public.platform_settings for select to authenticated using(public.is_admin());
create policy invoices_business_read on public.invoices for select to authenticated using(public.is_admin() or public.owns_business(business_id));
create policy ad_metrics_business_read on public.ad_metrics for select to authenticated using(public.is_admin() or exists(select 1 from public.campaigns c join public.advertisements a on a.id=c.advertisement_id where c.id=campaign_id and public.owns_business(a.business_id)));
create policy support_tickets_self_read on public.support_tickets for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy support_tickets_self_create on public.support_tickets for insert to authenticated with check(user_id=auth.uid() and status='open' and (order_id is null or exists(select 1 from public.orders o where o.id=order_id and o.customer_id=auth.uid())));

-- No client-side write policy is intentionally provided for financial, campaign,
-- QR-reward, stock, registration-confirmation, plan-price, or admin-setting records.
