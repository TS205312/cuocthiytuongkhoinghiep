import { NextResponse } from "next/server";
import { userSupabase } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin"),
    host =
      request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return !!origin && !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}
export async function GET() {
  const db = await userSupabase();
  if (!db) return NextResponse.json({ configured: false, items: [] });
  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser();
  if (authError || !user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data, error } = await db
    .from("cart_items")
    .select("product_id,quantity")
    .order("updated_at", { ascending: true });
  if (error)
    return NextResponse.json(
      { error: "Could not load your saved cart." },
      { status: 503 },
    );
  return NextResponse.json({
    configured: true,
    items: (data ?? []).map((row) => ({
      id: row.product_id,
      quantity: row.quantity,
    })),
  });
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
    error: authError,
  } = await db.auth.getUser();
  if (authError || !user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as {
    items?: unknown;
  } | null;
  if (!body || !Array.isArray(body.items) || body.items.length > 30)
    return NextResponse.json(
      { error: "Cart payload is invalid." },
      { status: 400 },
    );
  const items = body.items.map((item) => {
    if (!item || typeof item !== "object") return null;
    const value = item as {
      id?: unknown;
      productId?: unknown;
      quantity?: unknown;
    };
    const productId = value.productId ?? value.id;
    return typeof productId === "string" && typeof value.quantity === "number"
      ? { productId, quantity: value.quantity }
      : null;
  });
  if (items.some((item) => !item))
    return NextResponse.json(
      { error: "A cart item is invalid." },
      { status: 400 },
    );
  const { data, error } = await db.rpc("set_my_cart", { items });
  if (error)
    return NextResponse.json(
      {
        error: error.message.includes("cart_item_unavailable")
          ? "A cart product is no longer available in the requested quantity."
          : "Cart could not be saved.",
      },
      { status: 400 },
    );
  return NextResponse.json({ items: data ?? [] });
}
