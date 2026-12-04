-- Per-image provenance and moderation. Legacy image_urls remain readable for compatibility.
create table if not exists public.destination_media (
  image_id uuid primary key default gen_random_uuid(),
  destination_id text not null references public.destination_profiles(id) on delete cascade,
  storage_path text not null unique,
  image_url text not null,
  image_role text not null default 'gallery' check (image_role in ('cover','gallery')),
  position integer not null default 0 check (position >= 0),
  alt_text text not null,
  description jsonb not null default '{}'::jsonb,
  source_url text,
  author text,
  license_name text,
  license_url text,
  attribution_text text,
  review_status text not null default 'pending_review'
    check (review_status in ('pending_review','approved','rejected','needs_license_check')),
  uploaded_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(destination_id, position)
);
create index if not exists destination_media_destination_idx on public.destination_media(destination_id, position);
create index if not exists destination_media_review_idx on public.destination_media(review_status);
alter table public.destination_media enable row level security;
create policy destination_media_public_approved_read on public.destination_media
  for select to anon, authenticated using (
    review_status = 'approved' and exists (
      select 1 from public.destination_profiles p where p.id = destination_id and p.data_status = 'approved'
    )
  );
create policy destination_media_editor_read on public.destination_media
  for select to authenticated using (public.can_edit_destinations());
create policy destination_media_editor_insert on public.destination_media
  for insert to authenticated with check (public.can_edit_destinations() and uploaded_by = auth.uid());
create policy destination_media_editor_update on public.destination_media
  for update to authenticated using (public.can_edit_destinations()) with check (public.can_edit_destinations());
create policy destination_media_editor_delete on public.destination_media
  for delete to authenticated using (public.can_edit_destinations());
grant select on public.destination_media to anon, authenticated;
grant insert, update, delete on public.destination_media to authenticated;

-- Rollback: drop policies and table; image objects intentionally remain in Storage for manual cleanup.
