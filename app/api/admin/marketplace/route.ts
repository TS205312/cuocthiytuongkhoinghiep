import { NextResponse } from "next/server";
import { userSupabase } from "@/lib/supabase/server";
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
export async function GET() {
  const db = await userSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    );
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data: roles } = await db
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);
  if (!roles?.some((r) => r.role === "admin"))
    return NextResponse.json(
      { error: "Admin access required." },
      { status: 403 },
    );
  const [businesses, stores, products] = await Promise.all([
    db
      .from("businesses")
      .select("id,legal_name,display_name,verification_state,created_at")
      .eq("verification_state", "pending")
      .order("created_at"),
    db
      .from("stores")
      .select("id,business_id,name,slug,status,created_at")
      .eq("status", "pending_review")
      .order("created_at"),
    db
      .from("products")
      .select("id,store_id,name,slug,price_vnd,stock_count,status,created_at")
      .eq("status", "pending_review")
      .order("created_at"),
  ]);
  if (businesses.error || stores.error || products.error)
    return NextResponse.json(
      { error: "Could not load marketplace reviews." },
      { status: 503 },
    );
  return NextResponse.json({
    businesses: businesses.data,
    stores: stores.data,
    products: products.data,
  });
}
export async function PATCH(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-origin request rejected." },
      { status: 403 },
    );
  const db = await userSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    );
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as {
    kind?: unknown;
    id?: unknown;
    approved?: unknown;
  } | null;
  if (
    !body ||
    !(["business", "store", "product"] as unknown[]).includes(body.kind) ||
    typeof body.id !== "string" ||
    typeof body.approved !== "boolean"
  )
    return NextResponse.json(
      { error: "Invalid review action." },
      { status: 400 },
    );
  const { error } = await db.rpc("review_marketplace_listing", {
    entity_kind: body.kind,
    target_id: body.id,
    approved: body.approved,
  });
  if (error)
    return NextResponse.json(
      {
        error:
          "Review failed. Admin role and verified parent listings are required.",
      },
      { status: 403 },
    );
  return NextResponse.json({ ok: true });
}
