import { NextResponse } from "next/server";
import { userSupabase } from "@/lib/supabase/server";
import {
  destinationMergeReport,
  destinationProfiles as seedProfiles,
  emptyPendingTranslations,
  seedDataset,
  type DestinationDataStatus,
  type TranslationTargetKey,
} from "@/lib/data";

export const dynamic = "force-dynamic";

function sameOrigin(request: Request) {
  const o = request.headers.get("origin"),
    h = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return !!o && !!h && new URL(o).host === h;
  } catch {
    return false;
  }
}

async function requireEditorOrAdmin() {
  const db = await userSupabase();
  if (!db) {
    return {
      error: NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 503 },
      ),
    };
  }
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) {
    return {
      error: NextResponse.json({ error: "Sign in required." }, { status: 401 }),
    };
  }
  const { data: roles } = await db
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);
  const hasPermission = roles?.some(
    (r) => r.role === "admin" || r.role === "editor",
  );
  if (!hasPermission) {
    return {
      error: NextResponse.json(
        { error: "Admin or editor access required." },
        { status: 403 },
      ),
    };
  }
  return { db, user };
}

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function GET() {
  const auth = await requireEditorOrAdmin();
  if ("error" in auth) return auth.error;

  const [unitsRes, profilesRes, mediaRes] = await Promise.all([
    auth.db
      .from("administrative_units")
      .select("*")
      .order("id", { ascending: true }),
    auth.db
      .from("destination_profiles")
      .select("*")
      .order("province_id", { ascending: true })
      .order("name", { ascending: true }),
    auth.db
      .from("destination_media")
      .select("destination_id,image_url,image_role,position,attribution_text,source_url")
      .eq("review_status", "approved")
      .order("image_role", { ascending: true })
      .order("position"),
  ]);

  if (unitsRes.error || profilesRes.error) {
    return NextResponse.json(
      { error: "Could not load destination profiles." },
      { status: 503 },
    );
  }

  const approvedMedia = new Map<string, NonNullable<typeof mediaRes.data>>();
  for (const item of mediaRes.data ?? []) {
    const rows = approvedMedia.get(item.destination_id) ?? [];
    rows.push(item);
    approvedMedia.set(item.destination_id, rows);
  }
  const localProfileBySeedId = new Map(seedProfiles.map((profile) => [profile.seed_id ?? profile.id, profile]));
  const profiles = (profilesRes.data ?? []).map((profile) => {
    const images = approvedMedia.get(profile.id);
    if (images?.length) return {
      ...profile,
      image_urls: images.map((image) => image.image_url),
      image_attributions: images.map((image) => ({ url: image.image_url, copyright: image.attribution_text ?? "", source: image.source_url ?? "" })),
    };
    if (!Array.isArray(profile.image_urls) || profile.image_urls.length === 0) {
      const local = localProfileBySeedId.get(profile.seed_id ?? profile.id);
      if (local?.image_urls.length) return { ...profile, image_urls: [...local.image_urls], image_attributions: [...local.image_attributions] };
    }
    return profile;
  });
  return NextResponse.json({
    administrativeUnits: unitsRes.data ?? [],
    profiles,
    mergeReport: destinationMergeReport,
  });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json(
      { error: "Cross-origin request rejected." },
      { status: 403 },
    );
  }
  const auth = await requireEditorOrAdmin();
  if ("error" in auth) return auth.error;

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (
    !body ||
    typeof body.name !== "string" ||
    body.name.trim().length < 2 ||
    typeof body.province_id !== "string" ||
    typeof body.category !== "string" ||
    typeof body.short_description !== "string" ||
    body.short_description.trim().length < 5
  ) {
    return NextResponse.json(
      { error: "Invalid destination profile payload." },
      { status: 400 },
    );
  }

  const unit = seedDataset.administrative_units.find(
    (u) => u.id === body.province_id,
  );
  if (!unit) {
    return NextResponse.json(
      { error: "Unknown province_id." },
      { status: 400 },
    );
  }

  const lat = typeof body.latitude === "number" ? body.latitude : null;
  const lng = typeof body.longitude === "number" ? body.longitude : null;
  const coordSource =
    typeof body.coordinate_source === "string"
      ? body.coordinate_source.trim()
      : "";
  const coordsProvided =
    lat !== null &&
    lng !== null &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  if (coordsProvided && coordSource.length < 3) {
    return NextResponse.json(
      { error: "Verified coordinate source is required when setting coordinates." },
      { status: 400 },
    );
  }

  const baseSlug = slugify(body.name) || `dest-${Date.now()}`;
  const customId =
    typeof body.id === "string" && /^[a-z0-9-]+$/.test(body.id)
      ? body.id
      : `${unit.id}-${baseSlug.slice(0, 24)}-${Date.now().toString(36)}`;

  const payload = {
    id: customId,
    slug:
      typeof body.slug === "string" && body.slug.trim()
        ? slugify(body.slug)
        : `${baseSlug}-${Date.now().toString(36)}`,
    name: body.name.trim(),
    province_id: unit.id,
    province_name: unit.name,
    region: unit.region,
    category: body.category.trim(),
    short_description: body.short_description.trim(),
    story:
      typeof body.story === "string" && body.story.trim()
        ? body.story.trim()
        : null,
    address_text:
      typeof body.address_text === "string" && body.address_text.trim()
        ? body.address_text.trim()
        : null,
    latitude: coordsProvided ? lat : null,
    longitude: coordsProvided ? lng : null,
    coordinates_status: coordsProvided ? "verified" : "not_verified",
    coordinate_source: coordsProvided ? coordSource : null,
    opening_hours:
      typeof body.opening_hours === "string" && body.opening_hours.trim()
        ? body.opening_hours.trim()
        : null,
    ticket_price:
      typeof body.ticket_price === "string" && body.ticket_price.trim()
        ? body.ticket_price.trim()
        : null,
    official_website:
      typeof body.official_website === "string" && body.official_website.trim()
        ? body.official_website.trim()
        : null,
    phone:
      typeof body.phone === "string" && body.phone.trim()
        ? body.phone.trim()
        : null,
    data_status: "draft_needs_local_verification",
    translation_targets: ["en", "ko", "ja", "zh-CN"],
    translation_status: "vi_only_translation_pending",
    translations: emptyPendingTranslations(),
    source_status: coordsProvided
      ? "verified_source"
      : "needs_local_or_official_source",
    source_note:
      typeof body.source_note === "string" && body.source_note.trim()
        ? body.source_note.trim()
        : "Hồ sơ tạo mới từ trang quản trị; cần kiểm chứng trước khi công khai.",
    search_keywords: [
      body.name.trim(),
      unit.name,
      body.category.trim(),
      ...unit.legacy_names_for_search,
    ],
  };

  const { data, error } = await auth.db
    .from("destination_profiles")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Could not create destination profile." },
      { status: 400 },
    );
  }

  return NextResponse.json({ profile: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json(
      { error: "Cross-origin request rejected." },
      { status: 403 },
    );
  }
  const auth = await requireEditorOrAdmin();
  if ("error" in auth) return auth.error;

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body || typeof body.id !== "string" || typeof body.action !== "string") {
    return NextResponse.json(
      { error: "Invalid destination update payload." },
      { status: 400 },
    );
  }

  if (body.action === "review") {
    const allowed: DestinationDataStatus[] = [
      "draft_needs_local_verification",
      "pending_review",
      "approved",
      "rejected",
      "archived",
    ];
    if (
      typeof body.data_status !== "string" ||
      !allowed.includes(body.data_status as DestinationDataStatus)
    ) {
      return NextResponse.json(
        { error: "Invalid data_status." },
        { status: 400 },
      );
    }
    const { data, error } = await auth.db.rpc("review_destination_profile", {
      target_id: body.id,
      next_status: body.data_status,
      review_note:
        typeof body.source_note === "string" ? body.source_note : null,
    });
    if (error) {
      return NextResponse.json(
        { error: "Could not update destination review state." },
        { status: 400 },
      );
    }
    return NextResponse.json({ profile: data });
  }

  if (body.action === "verify_coordinates") {
    const lat = Number(body.latitude);
    const lng = Number(body.longitude);
    const source =
      typeof body.coordinate_source === "string"
        ? body.coordinate_source.trim()
        : "";
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180 ||
      source.length < 3
    ) {
      return NextResponse.json(
        { error: "Valid coordinates and coordinate source are required." },
        { status: 400 },
      );
    }
    const { data, error } = await auth.db.rpc(
      "verify_destination_coordinates",
      {
        target_id: body.id,
        lat,
        lng,
        source_ref: source,
      },
    );
    if (error) {
      return NextResponse.json(
        { error: "Could not verify destination coordinates." },
        { status: 400 },
      );
    }
    return NextResponse.json({ profile: data });
  }

  if (body.action === "save_translation") {
    const allowedLocales: TranslationTargetKey[] = ["en", "ko", "ja", "zh-CN"];
    const targetLocale = body.locale;
    const status = body.status;
    if (
      typeof targetLocale !== "string" ||
      !allowedLocales.includes(targetLocale as TranslationTargetKey) ||
      (status !== "pending" && status !== "draft" && status !== "approved")
    ) {
      return NextResponse.json(
        { error: "Invalid translation locale or status." },
        { status: 400 },
      );
    }
    const { data, error } = await auth.db.rpc(
      "save_destination_translation",
      {
        target_id: body.id,
        target_locale: targetLocale,
        next_status: status,
        translated_name: typeof body.name === "string" ? body.name : "",
        translated_short_description:
          typeof body.short_description === "string"
            ? body.short_description
            : "",
        translated_story: typeof body.story === "string" ? body.story : null,
        translated_address:
          typeof body.address_text === "string" ? body.address_text : null,
      },
    );
    if (error) {
      return NextResponse.json(
        { error: "Could not save translation. Text is required before approval." },
        { status: 400 },
      );
    }
    return NextResponse.json({ profile: data });
  }

  if (body.action === "update_profile") {
    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    const optionalNullableStrings = [
      "story",
      "address_text",
      "opening_hours",
      "ticket_price",
      "official_website",
      "phone",
      "source_note",
    ] as const;
    if (typeof body.name === "string" && body.name.trim()) {
      patch.name = body.name.trim();
    }
    if (typeof body.category === "string" && body.category.trim()) {
      patch.category = body.category.trim();
    }
    if (
      typeof body.short_description === "string" &&
      body.short_description.trim()
    ) {
      patch.short_description = body.short_description.trim();
    }
    for (const key of optionalNullableStrings) {
      if (key in body) {
        const val = body[key];
        patch[key] =
          typeof val === "string" && val.trim() ? val.trim() : null;
      }
    }
    const { data, error } = await auth.db
      .from("destination_profiles")
      .update(patch)
      .eq("id", body.id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Could not update destination profile." },
        { status: 400 },
      );
    }
    return NextResponse.json({ profile: data });
  }

  return NextResponse.json(
    { error: "Unsupported action." },
    { status: 400 },
  );
}
