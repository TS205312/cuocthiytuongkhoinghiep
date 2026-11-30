-- Recheck parent publication and verification state at every public read boundary.
-- Security-definer helpers are read-only and return only whether a record is public.
create or replace function public.is_business_verified(target_business_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.businesses b
    where b.id = target_business_id and b.verification_state = 'verified'
  )
$$;

create or replace function public.is_approved_business_member(target_business_id uuid, allowed_roles text[])
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.business_members m
    where m.business_id = target_business_id
      and m.user_id = auth.uid()
      and m.approved_at is not null
      and m.member_role = any(allowed_roles)
  )
$$;

create or replace function public.can_manage_business(target_business_id uuid, allowed_roles text[])
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select public.owns_business(target_business_id)
    or public.is_approved_business_member(target_business_id, allowed_roles)
$$;

create or replace function public.is_store_public(target_store_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.stores s
    where s.id = target_store_id
      and s.status = 'published'
      and public.is_business_verified(s.business_id)
  )
$$;

create or replace function public.is_qr_target_public(target_type text, target_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select case target_type
    when 'heritage_site' then exists (
      select 1 from public.heritage_sites s
      where s.id = target_id and s.publish_state = 'published'
    )
    when 'store' then public.is_store_public(target_id)
    when 'product' then exists (
      select 1 from public.products p
      where p.id = target_id and p.status = 'published'
        and public.is_store_public(p.store_id)
    )
    when 'exhibition' then exists (
      select 1 from public.exhibitions e
      where e.id = target_id and e.status = 'published'
    )
    when 'event' then exists (
      select 1 from public.events e
      where e.id = target_id and e.status = 'published'
    )
    else false
  end
$$;

drop policy if exists stores_public_read on public.stores;
create policy stores_public_read on public.stores for select to anon, authenticated
using (public.is_store_public(id) or (auth.uid() is not null and (public.can_manage_business(business_id, array['owner','manager']) or public.is_admin())));

drop policy if exists stores_owner_write on public.stores;
create policy stores_owner_write on public.stores for all to authenticated
using (public.can_manage_business(business_id, array['owner','manager']) or public.is_admin())
with check ((public.can_manage_business(business_id, array['owner','manager']) and status in ('draft','pending_review')) or public.is_admin());

drop policy if exists product_public_read on public.products;
create policy product_public_read on public.products for select to anon, authenticated
using (
  (status = 'published' and public.is_store_public(store_id))
  or public.is_admin()
  or exists(select 1 from public.stores s where s.id = store_id and public.can_manage_business(s.business_id, array['owner','manager','catalog_editor']))
);

drop policy if exists product_owner_write on public.products;
create policy product_owner_write on public.products for all to authenticated
using (public.is_admin() or exists(
  select 1 from public.stores s where s.id = store_id
    and public.can_manage_business(s.business_id, array['owner','manager','catalog_editor'])
))
with check (public.is_admin() or (status in ('draft','pending_review') and exists(
  select 1 from public.stores s where s.id = store_id
    and public.can_manage_business(s.business_id, array['owner','manager','catalog_editor'])
)));

drop policy if exists product_media_public_read on public.product_media;
create policy product_media_public_read on public.product_media for select to anon, authenticated
using (exists (
  select 1 from public.products p
  where p.id = product_id and (
    (p.status = 'published' and public.is_store_public(p.store_id))
    or public.is_admin()
    or exists(select 1 from public.stores s where s.id = p.store_id and public.can_manage_business(s.business_id, array['owner','manager','catalog_editor']))
  )
));

drop policy if exists ads_public_read on public.advertisements;
create policy ads_public_read on public.advertisements for select to anon, authenticated
using (
  (status = 'published'
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
    and public.is_business_verified(business_id))
  or public.can_manage_business(business_id, array['owner','manager'])
  or public.is_admin()
);

drop policy if exists qr_public_read on public.qr_codes;
create policy qr_public_read on public.qr_codes for select to anon, authenticated
using ((active and public.is_qr_target_public(entity_type, entity_id)) or public.is_admin());

-- SECURITY DEFINER routines use an empty search path and schema-qualified relations.
create or replace function public.has_role(required public.app_role)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.user_roles where user_id = auth.uid() and role = required) $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select public.has_role('admin') $$;

create or replace function public.owns_business(bid uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.businesses where id = bid and owner_id = auth.uid()) $$;

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end
$$;
