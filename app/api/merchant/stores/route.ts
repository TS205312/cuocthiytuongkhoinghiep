import { NextResponse } from "next/server";
import { userSupabase } from "@/lib/supabase/server";
function sameOrigin(request: Request) {
  const o = request.headers.get("origin"),
    h = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return !!o && !!h && new URL(o).host === h;
  } catch {
    return false;
  }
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
    storeId?: unknown;
    action?: unknown;
  } | null;
  if (!body || typeof body.storeId !== "string" || body.action !== "submit")
    return NextResponse.json(
      { error: "Invalid store submission." },
      { status: 400 },
    );
  const { data, error } = await db
    .from("stores")
    .update({ status: "pending_review" })
    .eq("id", body.storeId)
    .eq("status", "draft")
    .select("id,status")
    .maybeSingle();
  if (error || !data)
    return NextResponse.json(
      {
        error:
          "Store could not be submitted. It must belong to your account and still be a draft.",
      },
      { status: 403 },
    );
  return NextResponse.json({ store: data });
}
