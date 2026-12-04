import { NextResponse } from "next/server";
import { serviceSupabase, userSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const MAX_BYTES = 5 * 1024 * 1024;
const MIME_EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try { return !!origin && !!host && new URL(origin).host === host; } catch { return false; }
}

async function editor() {
  const db = await userSupabase();
  if (!db) return { response: NextResponse.json({ error: "Supabase is not configured." }, { status: 503 }) };
  const { data: { user } } = await db.auth.getUser();
  if (!user) return { response: NextResponse.json({ error: "Sign in required." }, { status: 401 }) };
  const { data: roles } = await db.from("user_roles").select("role").eq("user_id", user.id);
  if (!roles?.some((r) => r.role === "admin" || r.role === "editor")) return { response: NextResponse.json({ error: "Admin or editor access required." }, { status: 403 }) };
  return { db, user };
}

export async function GET(request: Request) {
  const auth = await editor();
  if ("response" in auth) return auth.response;
  const destinationId = new URL(request.url).searchParams.get("destination_id");
  let query = auth.db.from("destination_media").select("*").order("position").order("created_at", { ascending: false });
  if (destinationId) query = query.eq("destination_id", destinationId);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Could not load destination media." }, { status: 503 });
  return NextResponse.json({ media: data ?? [] });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  const auth = await editor();
  if ("response" in auth) return auth.response;
  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Multipart form data required." }, { status: 400 });
  const destinationId = String(form.get("destinationId") ?? "").trim();
  const file = form.get("file");
  const altText = String(form.get("altText") ?? "").trim();
  const licenseName = String(form.get("licenseName") ?? "").trim();
  const author = String(form.get("author") ?? "").trim();
  const sourceUrl = String(form.get("sourceUrl") ?? "").trim();
  const licenseUrl = String(form.get("licenseUrl") ?? "").trim();
  const role = form.get("imageRole") === "cover" ? "cover" : "gallery";
  if (!destinationId || !(file instanceof File) || altText.length < 3) return NextResponse.json({ error: "Destination, image, and descriptive alt text are required." }, { status: 400 });
  if (!(file.type in MIME_EXT)) return NextResponse.json({ error: "Only JPG, PNG, and WEBP images are supported." }, { status: 400 });
  if (file.size <= 0 || file.size > MAX_BYTES) return NextResponse.json({ error: "Image size must be between 1 byte and 5 MB." }, { status: 400 });
  const adminDb = serviceSupabase() ?? auth.db;
  const { data: profile } = await adminDb.from("destination_profiles").select("id").eq("id", destinationId).maybeSingle();
  if (!profile) return NextResponse.json({ error: "Destination profile not found." }, { status: 404 });
  const bucket = process.env.SUPABASE_DESTINATION_MEDIA_BUCKET ?? "destination-media";
  const storagePath = `${destinationId}/${Date.now()}-${crypto.randomUUID()}.${MIME_EXT[file.type]}`;
  const { error: uploadError } = await adminDb.storage.from(bucket).upload(storagePath, new Uint8Array(await file.arrayBuffer()), { contentType: file.type, upsert: false });
  if (uploadError) return NextResponse.json({ error: "Could not upload image to storage." }, { status: 503 });
  const imageUrl = adminDb.storage.from(bucket).getPublicUrl(storagePath).data.publicUrl;
  const { count } = await adminDb.from("destination_media").select("image_id", { count: "exact", head: true }).eq("destination_id", destinationId);
  const reviewStatus = licenseName && licenseUrl && (author || sourceUrl) ? "pending_review" : "needs_license_check";
  const { data, error } = await adminDb.from("destination_media").insert({
    destination_id: destinationId, storage_path: storagePath, image_url: imageUrl, image_role: role,
    position: count ?? 0, alt_text: altText, source_url: sourceUrl || null, author: author || null,
    license_name: licenseName || null, license_url: licenseUrl || null,
    attribution_text: [author, licenseName].filter(Boolean).join(" · ") || null,
    review_status: reviewStatus, uploaded_by: auth.user.id,
  }).select("*").single();
  if (error) {
    await adminDb.storage.from(bucket).remove([storagePath]);
    return NextResponse.json({ error: "Could not save image review record." }, { status: 503 });
  }
  return NextResponse.json({ media: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  const auth = await editor();
  if ("response" in auth) return auth.response;
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || typeof body.image_id !== "string") return NextResponse.json({ error: "Image id is required." }, { status: 400 });
  if (body.review_status === "approved") {
    const { data: item } = await auth.db.from("destination_media").select("alt_text,source_url,author,license_name,license_url").eq("image_id", body.image_id).maybeSingle();
    if (!item?.alt_text || !item.source_url || !item.author || !item.license_name || !item.license_url) {
      return NextResponse.json({ error: "Approval requires alt text, source page, author, license name, and license URL." }, { status: 400 });
    }
  }
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (["pending_review", "approved", "rejected", "needs_license_check"].includes(String(body.review_status))) {
    patch.review_status = body.review_status;
    patch.reviewed_by = body.review_status === "pending_review" ? null : auth.user.id;
  }
  for (const key of ["alt_text", "source_url", "author", "license_name", "license_url", "attribution_text", "image_role"] as const) {
    if (typeof body[key] === "string") patch[key] = body[key];
  }
  if (typeof body.position === "number" && Number.isInteger(body.position) && body.position >= 0) patch.position = body.position;
  const { data, error } = await auth.db.from("destination_media").update(patch).eq("image_id", body.image_id).select("*").single();
  if (error) return NextResponse.json({ error: "Could not update image record." }, { status: 400 });
  return NextResponse.json({ media: data });
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  const auth = await editor();
  if ("response" in auth) return auth.response;
  const id = new URL(request.url).searchParams.get("image_id");
  if (!id) return NextResponse.json({ error: "Image id is required." }, { status: 400 });
  const { data: media, error } = await auth.db.from("destination_media").select("storage_path").eq("image_id", id).maybeSingle();
  if (error || !media) return NextResponse.json({ error: "Image not found." }, { status: 404 });
  const { error: deleteError } = await auth.db.from("destination_media").delete().eq("image_id", id);
  if (deleteError) return NextResponse.json({ error: "Could not delete image record." }, { status: 400 });
  const bucket = process.env.SUPABASE_DESTINATION_MEDIA_BUCKET ?? "destination-media";
  await (serviceSupabase() ?? auth.db).storage.from(bucket).remove([media.storage_path]);
  return NextResponse.json({ ok: true });
}
