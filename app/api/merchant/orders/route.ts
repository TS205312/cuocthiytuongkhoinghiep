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
  const { data, error } = await db
    .from("store_orders")
    .select(
      "id,store_id,order_id,state,subtotal_vnd,created_at,orders(id,state,shipping_address,created_at),stores(name)",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  if (error)
    return NextResponse.json(
      { error: "Could not load seller orders." },
      { status: 503 },
    );
  return NextResponse.json({ orders: data ?? [] });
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
    storeOrderId?: unknown;
    state?: unknown;
  } | null;
  if (
    !body ||
    typeof body.storeOrderId !== "string" ||
    !(["processing", "shipped", "delivered"] as unknown[]).includes(body.state)
  )
    return NextResponse.json(
      { error: "Invalid order update." },
      { status: 400 },
    );
  const { error } = await db.rpc("update_store_order_state", {
    target_store_order: body.storeOrderId,
    next_state: body.state,
  });
  if (error)
    return NextResponse.json(
      {
        error:
          "Order status could not be updated. Check seller access and allowed transition.",
      },
      { status: 403 },
    );
  return NextResponse.json({ ok: true });
}
