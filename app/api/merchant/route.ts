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
  const { data: businesses, error } = await db
    .from("businesses")
    .select(
      "id,legal_name,display_name,verification_state,created_at,stores(id,name,slug,status,products(id,name,price_vnd,stock_count,status,origin,description))",
    )
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });
  if (error)
    return NextResponse.json(
      { error: "Could not load seller workspace." },
      { status: 503 },
    );
  return NextResponse.json({ businesses: businesses ?? [] });
}
export async function POST(request: Request) {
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
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (
    !body ||
    [body.legalName, body.displayName, body.storeName, body.slug].some(
      (v) => typeof v !== "string",
    )
  )
    return NextResponse.json(
      { error: "Complete all business and store fields." },
      { status: 400 },
    );
  const { data, error } = await db.rpc("register_merchant_business", {
    legal: body.legalName,
    display: body.displayName,
    store_name: body.storeName,
    store_slug: body.slug,
    contact:
      typeof body.contactEmail === "string"
        ? body.contactEmail
        : (user.email ?? ""),
  });
  if (error)
    return NextResponse.json(
      {
        error: error.message.includes("business_already_registered")
          ? "This account already has a business."
          : "Could not register the business. Check its name and unique store URL.",
      },
      { status: 400 },
    );
  return NextResponse.json(
    { businessId: data, message: "Seller application submitted for review." },
    { status: 201 },
  );
}
