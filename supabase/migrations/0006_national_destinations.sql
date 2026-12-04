-- Expand Chạm Việt from Huế seed records to 34 provincial administrative units
-- and national destination profiles with strict draft/approval, provenance,
-- coordinate verification, translation review, and backup/rollback safety.

create table if not exists public.administrative_units (
  id text primary key,
  name text not null,
  admin_type text not null check (admin_type in ('thanh-pho', 'tinh')),
  region text not null,
  profile_status text not null default 'seeded_needs_local_verification',
  description text not null,
  destination_count int not null default 0 check (destination_count >= 0),
  legacy_names_for_search text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.destination_profiles (
  id text primary key,
  seed_id text unique,
  slug text not null unique,
  name text not null,
  province_id text not null references public.administrative_units(id) on update cascade,
  province_name text not null,
  region text not null,
  category text not null,
  short_description text not null,
  story text,
  experiences jsonb not null default '[]',
  nearby_shops jsonb not null default '[]',
  nearby_events jsonb not null default '[]',
  address_text text,
  latitude double precision check (latitude is null or latitude between -90 and 90),
  longitude double precision check (longitude is null or longitude between -180 and 180),
  opening_hours text,
  ticket_price text,
  official_website text,
  phone text,
  image_urls jsonb not null default '[]',
  image_attributions jsonb not null default '[]',
  qr_code_url text,
  data_status text not null default 'draft_needs_local_verification'
    check (data_status in ('draft_needs_local_verification', 'pending_review', 'approved', 'rejected', 'archived')),
  coordinates_status text not null default 'not_verified'
    check (coordinates_status in ('not_verified', 'verified')),
  coordinate_source text,
  translation_targets text[] not null default array['en', 'ko', 'ja', 'zh-CN'],
  translation_status text not null default 'vi_only_translation_pending',
  translations jsonb not null default '{"en":{"status":"pending"},"ko":{"status":"pending"},"ja":{"status":"pending"},"zh-CN":{"status":"pending"}}',
  source_status text not null default 'needs_local_or_official_source',
  source_note text,
  search_keywords text[] not null default '{}',
  heritage_site_id uuid references public.heritage_sites(id) on delete set null,
  location_id uuid references public.locations(id) on delete set null,
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coordinates_status = 'not_verified' or (latitude is not null and longitude is not null))
);

create table if not exists public.destination_migration_backups (
  id uuid primary key default gen_random_uuid(),
  migration_name text not null,
  snapshot_kind text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

-- Preserve existing Huế locations and heritage_sites while allowing optional linkage to province_id.
alter table public.locations add column if not exists province_id text references public.administrative_units(id);
alter table public.heritage_sites add column if not exists province_id text references public.administrative_units(id);

-- Snapshot existing locations and heritage_sites prior to national merge (non-destructive).
insert into public.destination_migration_backups (migration_name, snapshot_kind, payload)
values (
  '0006_national_destinations',
  'pre_migration_locations_and_sites',
  jsonb_build_object(
    'locations', coalesce((select jsonb_agg(to_jsonb(l)) from public.locations l), '[]'::jsonb),
    'heritage_sites', coalesce((select jsonb_agg(to_jsonb(h)) from public.heritage_sites h), '[]'::jsonb)
  )
);

create index if not exists admin_units_region_idx on public.administrative_units (region, name);
create index if not exists admin_units_legacy_gin_idx on public.administrative_units using gin (legacy_names_for_search);
create index if not exists destination_profiles_filter_idx on public.destination_profiles (data_status, region, province_id, category);
create index if not exists destination_profiles_keywords_gin_idx on public.destination_profiles using gin (search_keywords);

create or replace function public.can_edit_destinations()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.is_admin() or public.has_role('editor')
$$;

create or replace function public.review_destination_profile(
  target_id text,
  next_status text,
  review_note text default null
)
returns public.destination_profiles
language plpgsql security definer set search_path = ''
as $$
declare
  updated_row public.destination_profiles;
begin
  if not public.can_edit_destinations() then
    raise exception 'editor_or_admin_required';
  end if;
  if next_status not in ('draft_needs_local_verification', 'pending_review', 'approved', 'rejected', 'archived') then
    raise exception 'invalid_destination_status';
  end if;

  update public.destination_profiles
  set
    data_status = next_status,
    source_note = coalesce(nullif(trim(review_note), ''), source_note),
    approved_by = case when next_status = 'approved' then auth.uid() else null end,
    approved_at = case when next_status = 'approved' then now() else null end,
    updated_at = now()
  where id = target_id
  returning * into updated_row;

  if not found then
    raise exception 'destination_not_found';
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, metadata)
  values (
    auth.uid(),
    'destination_review_' || next_status,
    'destination_profile',
    jsonb_build_object('destination_id', target_id, 'data_status', next_status)
  );

  return updated_row;
end
$$;

create or replace function public.verify_destination_coordinates(
  target_id text,
  lat double precision,
  lng double precision,
  source_ref text
)
returns public.destination_profiles
language plpgsql security definer set search_path = ''
as $$
declare
  updated_row public.destination_profiles;
begin
  if not public.can_edit_destinations() then
    raise exception 'editor_or_admin_required';
  end if;
  if lat is null or lng is null or lat not between -90 and 90 or lng not between -180 and 180 then
    raise exception 'invalid_coordinates';
  end if;
  if length(trim(coalesce(source_ref, ''))) < 3 then
    raise exception 'coordinate_source_required';
  end if;

  update public.destination_profiles
  set
    latitude = lat,
    longitude = lng,
    coordinates_status = 'verified',
    coordinate_source = trim(source_ref),
    source_status = 'verified_source',
    updated_at = now()
  where id = target_id
  returning * into updated_row;

  if not found then
    raise exception 'destination_not_found';
  end if;

  return updated_row;
end
$$;

create or replace function public.save_destination_translation(
  target_id text,
  target_locale text,
  next_status text,
  translated_name text,
  translated_short_description text,
  translated_story text default null,
  translated_address text default null
)
returns public.destination_profiles
language plpgsql security definer set search_path = ''
as $$
declare
  existing_row public.destination_profiles;
  next_translations jsonb;
  approved_count int := 0;
  next_translation_status text := 'vi_only_translation_pending';
  updated_row public.destination_profiles;
  loc text;
begin
  if not public.can_edit_destinations() then
    raise exception 'editor_or_admin_required';
  end if;
  if target_locale not in ('en', 'ko', 'ja', 'zh-CN') then
    raise exception 'invalid_translation_locale';
  end if;
  if next_status not in ('pending', 'draft', 'approved') then
    raise exception 'invalid_translation_status';
  end if;
  if next_status = 'approved' and (
    length(trim(coalesce(translated_name, ''))) = 0
    or length(trim(coalesce(translated_short_description, ''))) = 0
  ) then
    raise exception 'translation_text_required_before_approval';
  end if;

  select * into existing_row from public.destination_profiles where id = target_id for update;
  if not found then
    raise exception 'destination_not_found';
  end if;

  next_translations := coalesce(existing_row.translations, '{}'::jsonb) || jsonb_build_object(
    target_locale,
    jsonb_build_object(
      'status', next_status,
      'name', nullif(trim(coalesce(translated_name, '')), ''),
      'short_description', nullif(trim(coalesce(translated_short_description, '')), ''),
      'story', nullif(trim(coalesce(translated_story, '')), ''),
      'address_text', nullif(trim(coalesce(translated_address, '')), ''),
      'reviewed_by', case when next_status = 'approved' then auth.uid() else null end,
      'reviewed_at', case when next_status = 'approved' then now() else null end
    )
  );

  foreach loc in array existing_row.translation_targets loop
    if coalesce(next_translations -> loc ->> 'status', 'pending') = 'approved' then
      approved_count := approved_count + 1;
    end if;
  end loop;

  if approved_count = 0 then
    next_translation_status := 'vi_only_translation_pending';
  elsif approved_count < coalesce(array_length(existing_row.translation_targets, 1), 4) then
    next_translation_status := 'partial_translations_approved';
  else
    next_translation_status := 'all_target_translations_approved';
  end if;

  update public.destination_profiles
  set
    translations = next_translations,
    translation_status = next_translation_status,
    updated_at = now()
  where id = target_id
  returning * into updated_row;

  return updated_row;
end
$$;

revoke all on function public.can_edit_destinations() from public;
grant execute on function public.can_edit_destinations() to anon, authenticated;
revoke all on function public.review_destination_profile(text, text, text) from public, anon;
grant execute on function public.review_destination_profile(text, text, text) to authenticated;
revoke all on function public.verify_destination_coordinates(text, double precision, double precision, text) from public, anon;
grant execute on function public.verify_destination_coordinates(text, double precision, double precision, text) to authenticated;
revoke all on function public.save_destination_translation(text, text, text, text, text, text, text) from public, anon;
grant execute on function public.save_destination_translation(text, text, text, text, text, text, text) to authenticated;

alter table public.administrative_units enable row level security;
alter table public.destination_profiles enable row level security;
alter table public.destination_migration_backups enable row level security;

create policy admin_units_public_read on public.administrative_units
  for select to anon, authenticated
  using (true);

create policy admin_units_editor_write on public.administrative_units
  for all to authenticated
  using (public.can_edit_destinations())
  with check (public.can_edit_destinations());

-- Only approved destination profiles are visible publicly; draft_needs_local_verification stays hidden from anon/visitors.
create policy destination_profiles_public_approved_read on public.destination_profiles
  for select to anon, authenticated
  using (
    data_status = 'approved'
    or (auth.uid() is not null and public.can_edit_destinations())
  );

create policy destination_profiles_editor_write on public.destination_profiles
  for all to authenticated
  using (public.can_edit_destinations())
  with check (public.can_edit_destinations());

create policy destination_migration_backups_admin_only on public.destination_migration_backups
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
