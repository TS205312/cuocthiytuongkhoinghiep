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
    .from("orders")
    .select(
      "id,state,subtotal_vnd,shipping_vnd,total_vnd,currency,shipping_address,created_at,expires_at,order_items(id,product_name_snapshot,unit_price_vnd,quantity,line_total_vnd),payments(provider,status,amount_vnd,verified_at),store_orders(id,state,subtotal_vnd,stores(name))",
    )
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error)
    return NextResponse.json(
      { error: "Could not load orders." },
      { status: 503 },
    );
  return NextResponse.json({ orders: data ?? [] });
}
export async function DELETE(request: Request) {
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
    orderId?: unknown;
  } | null;
  if (!body || typeof body.orderId !== "string")
    return NextResponse.json(
      { error: "Order id is required." },
      { status: 400 },
    );
  const { data, error } = await db.rpc("cancel_marketplace_order", {
    target_order: body.orderId,
  });
  if (error)
    return NextResponse.json(
      { error: "Pending order could not be cancelled." },
      { status: 400 },
    );
  if (data !== true)
    return NextResponse.json(
      { error: "This order is no longer waiting for payment." },
      { status: 409 },
    );
  return NextResponse.json({ ok: true });
}
