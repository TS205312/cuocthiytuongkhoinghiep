import { places } from "./index";
import {
  mergeDestinationDatasets,
  normalizeNameForDedup,
  type AdministrativeUnit,
  type DestinationProfile,
  type MergeReport,
} from "./destinations";
import { distanceKm } from "@/lib/geo";

export type SqlExecutor = {
  query: <T extends Record<string, unknown>>(
    sql: string,
    params?: unknown[],
  ) => Promise<{ rows: T[] }>;
};

export type DbImportReport = MergeReport & {
  dbUnitsUpserted: number;
  dbProfilesInserted: number;
  dbProfilesMergedExisting: number;
  dbSkippedDuplicates: number;
  backupSnapshotId: string | null;
};

type ExistingDbSite = {
  id: string;
  slug: string;
  name: string;
  location_id: string | null;
  province_id: string | null;
  latitude: number | null;
  longitude: number | null;
};

/**
 * Safely imports 34 administrative units and 102 destination profiles into Postgres/Supabase:
 * 1. Captures a pre-import backup in `public.destination_migration_backups`.
 * 2. Preserves all existing Hue/verified rows in `locations`, `heritage_sites`, and `destination_profiles`.
 * 3. Merges and deduplicates by id/slug, normalized name within province, and verified coordinates proximity.
 * 4. Preserves `data_status`, `translation_status`, `source_status`, and leaves target translations `pending`.
 */
export async function importNationalDestinationsToDb(
  db: SqlExecutor,
): Promise<DbImportReport> {
  const merged = mergeDestinationDatasets(places);

  const backupRes = await db.query<{ id: string }>(
    `insert into public.destination_migration_backups (migration_name, snapshot_kind, payload)
     values (
       'import_national_102',
       'pre_import_snapshot',
       jsonb_build_object(
         'administrative_units', coalesce((select jsonb_agg(to_jsonb(a)) from public.administrative_units a), '[]'::jsonb),
         'destination_profiles', coalesce((select jsonb_agg(to_jsonb(d)) from public.destination_profiles d), '[]'::jsonb),
         'locations', coalesce((select jsonb_agg(to_jsonb(l)) from public.locations l), '[]'::jsonb),
         'heritage_sites', coalesce((select jsonb_agg(to_jsonb(h)) from public.heritage_sites h), '[]'::jsonb)
       )
     )
     returning id`,
  );
  const backupSnapshotId = backupRes.rows[0]?.id ?? null;

  let dbUnitsUpserted = 0;
  for (const unit of merged.administrativeUnits) {
    await db.query(
      `insert into public.administrative_units (
        id, name, admin_type, region, profile_status, description, destination_count, legacy_names_for_search, updated_at
      ) values ($1, $2, $3, $4, $5, $6, $7, $8::text[], now())
      on conflict (id) do update set
        name = excluded.name,
        admin_type = excluded.admin_type,
        region = excluded.region,
        profile_status = excluded.profile_status,
        description = excluded.description,
        destination_count = excluded.destination_count,
        legacy_names_for_search = excluded.legacy_names_for_search,
        updated_at = now()`,
      [
        unit.id,
        unit.name,
        unit.admin_type,
        unit.region,
        unit.profile_status,
        unit.description,
        unit.destination_count,
        unit.legacy_names_for_search,
      ],
    );
    dbUnitsUpserted += 1;
  }

  // Inspect existing heritage_sites + locations so Hue / existing verified records are preserved & linked.
  const existingSitesRes = await db.query<ExistingDbSite>(
    `select h.id, h.slug, h.name, h.location_id, h.province_id, l.latitude, l.longitude
     from public.heritage_sites h
     left join public.locations l on l.id = h.location_id`,
  );
  const existingLocationsRes = await db.query<{
    id: string;
    slug: string;
    name: string;
    latitude: number;
    longitude: number;
    province_id: string | null;
  }>(
    `select id, slug, name, latitude, longitude, province_id from public.locations`,
  );
  const existingProfilesRes = await db.query<{
    id: string;
    slug: string;
    name: string;
    province_id: string;
    latitude: number | null;
    longitude: number | null;
    coordinates_status: string;
  }>(
    `select id, slug, name, province_id, latitude, longitude, coordinates_status from public.destination_profiles`,
  );

  // Tag Hue seed locations/heritage_sites with province_id = 'vn-03' if unset.
  await db.query(
    `update public.locations
     set province_id = 'vn-03'
     where province_id is null
       and (slug like '%hue%' or lower(coalesce(address, '')) like '%huế%')`,
  );
  await db.query(
    `update public.heritage_sites h
     set province_id = l.province_id
     from public.locations l
     where h.location_id = l.id and h.province_id is null and l.province_id is not null`,
  );

  let dbProfilesInserted = 0;
  let dbProfilesMergedExisting = 0;
  let dbSkippedDuplicates = 0;

  for (const profile of merged.profiles) {
    const existingById = existingProfilesRes.rows.find(
      (r) => r.id === profile.id || r.slug === profile.slug,
    );
    const existingByName = existingProfilesRes.rows.find(
      (r) =>
        r.province_id === profile.province_id &&
        normalizeNameForDedup(r.name) === normalizeNameForDedup(profile.name),
    );
    const existingByLocation =
      profile.coordinates_status === "verified" &&
      profile.latitude !== null &&
      profile.longitude !== null
        ? existingProfilesRes.rows.find(
            (r) =>
              r.coordinates_status === "verified" &&
              r.latitude !== null &&
              r.longitude !== null &&
              r.province_id === profile.province_id &&
              distanceKm(
                [r.latitude, r.longitude],
                [profile.latitude!, profile.longitude!],
              ) <= 0.15,
          )
        : undefined;

    if (existingById || existingByName || existingByLocation) {
      dbSkippedDuplicates += 1;
      continue;
    }

    const matchedHeritageSite = existingSitesRes.rows.find(
      (h) =>
        h.slug === profile.slug ||
        normalizeNameForDedup(h.name) === normalizeNameForDedup(profile.name),
    );
    const matchedLocation = existingLocationsRes.rows.find(
      (l) =>
        l.slug === profile.slug ||
        normalizeNameForDedup(l.name) === normalizeNameForDedup(profile.name),
    );

    await db.query(
      `insert into public.destination_profiles (
        id, seed_id, slug, name, province_id, province_name, region, category,
        short_description, story, experiences, nearby_shops, nearby_events,
        address_text, latitude, longitude, opening_hours, ticket_price, official_website, phone,
        image_urls, image_attributions, qr_code_url, data_status, coordinates_status,
        coordinate_source, translation_targets, translation_status, translations,
        source_status, source_note, search_keywords, heritage_site_id, location_id
      ) values (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11::jsonb, $12::jsonb, $13::jsonb,
        $14, $15, $16, $17, $18, $19, $20,
        $21::jsonb, $22::jsonb, $23, $24, $25,
        $26, $27::text[], $28, $29::jsonb,
        $30, $31, $32::text[], $33, $34
      )
      on conflict (id) do nothing`,
      [
        profile.id,
        profile.seed_id,
        profile.slug,
        profile.name,
        profile.province_id,
        profile.province_name,
        profile.region,
        profile.category,
        profile.short_description,
        profile.story,
        JSON.stringify(profile.experiences),
        JSON.stringify(profile.nearby_shops),
        JSON.stringify(profile.nearby_events),
        profile.address_text,
        profile.latitude,
        profile.longitude,
        profile.opening_hours,
        profile.ticket_price,
        profile.official_website,
        profile.phone,
        JSON.stringify(profile.image_urls),
        JSON.stringify(profile.image_attributions),
        profile.qr_code_url,
        profile.data_status,
        profile.coordinates_status,
        profile.coordinate_source,
        profile.translation_targets,
        profile.translation_status,
        JSON.stringify(profile.translations),
        profile.source_status,
        profile.source_note,
        profile.search_keywords,
        matchedHeritageSite?.id ?? null,
        matchedLocation?.id ?? matchedHeritageSite?.location_id ?? null,
      ],
    );

    if (matchedHeritageSite || matchedLocation) {
      dbProfilesMergedExisting += 1;
    } else {
      dbProfilesInserted += 1;
    }
    existingProfilesRes.rows.push({
      id: profile.id,
      slug: profile.slug,
      name: profile.name,
      province_id: profile.province_id,
      latitude: profile.latitude,
      longitude: profile.longitude,
      coordinates_status: profile.coordinates_status,
    });
  }

  return {
    ...merged.report,
    dbUnitsUpserted,
    dbProfilesInserted,
    dbProfilesMergedExisting,
    dbSkippedDuplicates,
    backupSnapshotId,
  };
}

export async function restoreNationalDestinationsFromBackup(
  db: SqlExecutor,
  backupSnapshotId: string,
): Promise<boolean> {
  const snapRes = await db.query<{
    payload: {
      administrative_units?: AdministrativeUnit[];
      destination_profiles?: DestinationProfile[];
    };
  }>(
    `select payload from public.destination_migration_backups where id = $1`,
    [backupSnapshotId],
  );
  if (!snapRes.rows.length) return false;
  const payload = snapRes.rows[0].payload;
  await db.query(`delete from public.destination_profiles`);
  await db.query(`delete from public.administrative_units`);
  for (const unit of payload.administrative_units ?? []) {
    await db.query(
      `insert into public.administrative_units (
        id, name, admin_type, region, profile_status, description, destination_count, legacy_names_for_search
      ) values ($1,$2,$3,$4,$5,$6,$7,$8::text[])`,
      [
        unit.id,
        unit.name,
        unit.admin_type,
        unit.region,
        unit.profile_status,
        unit.description,
        unit.destination_count,
        unit.legacy_names_for_search,
      ],
    );
  }
  return true;
}
