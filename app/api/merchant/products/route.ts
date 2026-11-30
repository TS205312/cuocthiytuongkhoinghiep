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
  const b = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (
    !b ||
    typeof b.storeId !== "string" ||
    typeof b.name !== "string" ||
    typeof b.slug !== "string" ||
    typeof b.priceVnd !== "number" ||
    !Number.isSafeInteger(b.priceVnd) ||
    b.priceVnd < 0 ||
    typeof b.stockCount !== "number" ||
    !Number.isInteger(b.stockCount) ||
    b.stockCount < 0 ||
    b.stockCount > 1_000_000
  )
    return NextResponse.json(
      { error: "Product details are invalid." },
      { status: 400 },
    );
  const { data, error } = await db
    .from("products")
    .insert({
      store_id: b.storeId,
      name: b.name.trim(),
      slug: b.slug,
      price_vnd: b.priceVnd,
      stock_count: b.stockCount,
      description:
        typeof b.description === "string" ? b.description.slice(0, 5000) : "",
      origin: typeof b.origin === "string" ? b.origin.slice(0, 240) : null,
      status: "pending_review",
    })
    .select("id,name,status")
    .single();
  if (error)
    return NextResponse.json(
      {
        error:
          "Product could not be saved. Verify that the store belongs to your account and the URL is unique.",
      },
      { status: 400 },
    );
  return NextResponse.json(
    { product: data, message: "Product saved and sent for review." },
    { status: 201 },
  );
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
  const b = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!b || typeof b.id !== "string")
    return NextResponse.json(
      { error: "Product id is required." },
      { status: 400 },
    );
  const changes: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  for (const [input, column] of [
    ["name", "name"],
    ["description", "description"],
    ["origin", "origin"],
    ["priceVnd", "price_vnd"],
    ["stockCount", "stock_count"],
  ] as const) {
    if (input in b) changes[column] = b[input];
  }
  if (
    typeof changes.name !== "undefined" &&
    (typeof changes.name !== "string" || !changes.name.trim())
  )
    return NextResponse.json(
      { error: "Product name is required." },
      { status: 400 },
    );
  if (
    typeof changes.price_vnd !== "undefined" &&
    (!Number.isSafeInteger(changes.price_vnd) || Number(changes.price_vnd) < 0)
  )
    return NextResponse.json(
      { error: "Price must be a nonnegative integer in VND." },
      { status: 400 },
    );
  if (
    typeof changes.stock_count !== "undefined" &&
    (!Number.isInteger(changes.stock_count) ||
      Number(changes.stock_count) < 0 ||
      Number(changes.stock_count) > 1_000_000)
  )
    return NextResponse.json(
      { error: "Stock count is invalid." },
      { status: 400 },
    );
  const { data: existing, error: readError } = await db
    .from("products")
    .select("name,description,origin,price_vnd,stock_count")
    .eq("id", b.id)
    .maybeSingle();
  if (readError || !existing)
    return NextResponse.json(
      { error: "Product could not be updated." },
      { status: 404 },
    );
  const { data, error } = await db.rpc("update_own_product", {
    target_product: b.id,
    product_name: String(changes.name ?? existing.name),
    product_description: String(
      changes.description ?? existing.description ?? "",
    ),
    product_origin: String(changes.origin ?? existing.origin ?? ""),
    price_vnd: Number(changes.price_vnd ?? existing.price_vnd),
    stock_count: Number(changes.stock_count ?? existing.stock_count),
  });
  if (error || !data)
    return NextResponse.json(
      { error: "Product could not be updated." },
      { status: 400 },
    );
  return NextResponse.json({ product: data });
}
