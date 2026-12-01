-- Safe rollback for 0006_national_destinations.sql
-- Drops only the national destination expansion objects while preserving
-- pre-existing public.locations and public.heritage_sites Hue records.

drop policy if exists destination_migration_backups_admin_only on public.destination_migration_backups;
drop policy if exists destination_profiles_editor_write on public.destination_profiles;
drop policy if exists destination_profiles_public_approved_read on public.destination_profiles;
drop policy if exists admin_units_editor_write on public.administrative_units;
drop policy if exists admin_units_public_read on public.administrative_units;

drop function if exists public.save_destination_translation(text, text, text, text, text, text, text);
drop function if exists public.verify_destination_coordinates(text, double precision, double precision, text);
drop function if exists public.review_destination_profile(text, text, text);
drop function if exists public.can_edit_destinations();

alter table public.heritage_sites drop column if exists province_id;
alter table public.locations drop column if exists province_id;

drop table if exists public.destination_profiles;
drop table if exists public.administrative_units;
drop table if exists public.destination_migration_backups;
