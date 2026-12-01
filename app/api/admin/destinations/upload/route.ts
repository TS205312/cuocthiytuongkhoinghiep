import { NextResponse } from "next/server";
import { serviceSupabase, userSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

function sameOrigin(request: Request) {
  const o = request.headers.get("origin"),
    h = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return !!o && !!h && new URL(o).host === h;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json(
      { error: "Cross-origin request rejected." },
      { status: 403 },
    );
  }
  const db = await userSupabase();
  if (!db) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    );
  }
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const { data: roles } = await db
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);
  if (!roles?.some((r) => r.role === "admin" || r.role === "editor")) {
    return NextResponse.json(
      { error: "Admin or editor access required." },
      { status: 403 },
    );
  }

  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json(
      { error: "Multipart form data required." },
      { status: 400 },
    );
  }

  const destinationId = form.get("destinationId");
  const copyright = form.get("copyright");
  const source = form.get("source");
  const file = form.get("file");

  if (
    typeof destinationId !== "string" ||
    !destinationId.trim() ||
    typeof copyright !== "string" ||
    copyright.trim().length < 3 ||
    typeof source !== "string" ||
    source.trim().length < 3 ||
    !(file instanceof File)
  ) {
    return NextResponse.json(
      {
        error:
          "Destination id, image file, copyright attribution, and source are required.",
      },
      { status: 400 },
    );
  }

  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, and WEBP images are supported." },
      { status: 400 },
    );
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image size must be between 1 byte and 5 MB." },
      { status: 400 },
    );
  }

  const adminDb = serviceSupabase() ?? db;
  const { data: existing, error: fetchError } = await adminDb
    .from("destination_profiles")
    .select("id,image_urls,image_attributions")
    .eq("id", destinationId.trim())
    .maybeSingle();
  if (fetchError || !existing) {
    return NextResponse.json(
      { error: "Destination profile not found." },
      { status: 404 },
    );
  }

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";
  const bucket =
    process.env.SUPABASE_DESTINATION_MEDIA_BUCKET ?? "destination-media";
  const objectPath = `${destinationId.trim()}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const buffer = new Uint8Array(await file.arrayBuffer());

  const { error: uploadError } = await adminDb.storage
    .from(bucket)
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });
  if (uploadError) {
    return NextResponse.json(
      { error: "Could not upload image to storage." },
      { status: 503 },
    );
  }

  const publicUrl = adminDb.storage.from(bucket).getPublicUrl(objectPath).data
    .publicUrl;

  const prevUrls = Array.isArray(existing.image_urls)
    ? (existing.image_urls as string[])
    : [];
  const prevAttrs = Array.isArray(existing.image_attributions)
    ? (existing.image_attributions as Record<string, unknown>[])
    : [];

  const nextUrls = [...prevUrls, publicUrl];
  const nextAttrs = [
    ...prevAttrs,
    {
      url: publicUrl,
      copyright: copyright.trim(),
      source: source.trim(),
      uploaded_by: user.id,
      uploaded_at: new Date().toISOString(),
    },
  ];

  const { data: updated, error: updateError } = await adminDb
    .from("destination_profiles")
    .update({
      image_urls: nextUrls,
      image_attributions: nextAttrs,
      updated_at: new Date().toISOString(),
    })
    .eq("id", destinationId.trim())
    .select("*")
    .single();

  if (updateError) {
    return NextResponse.json(
      { error: "Image uploaded but could not update destination record." },
      { status: 503 },
    );
  }

  return NextResponse.json({ profile: updated, imageUrl: publicUrl }, { status: 201 });
}
