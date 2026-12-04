import { NextResponse } from "next/server";
import { userSupabase } from "@/lib/supabase/server";
import referenceDataset from "@/database/imports/cham_viet_destination_profiles_102_with_image_references.json";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const db = await userSupabase();
  if (!db) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const { data: { user } } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data: roles } = await db.from("user_roles").select("role").eq("user_id", user.id);
  if (!roles?.some((role) => role.role === "admin" || role.role === "editor")) return NextResponse.json({ error: "Admin or editor access required." }, { status: 403 });
  const id = new URL(request.url).searchParams.get("destination_id");
  if (!id) return NextResponse.json({ error: "Destination id is required." }, { status: 400 });
  const profile = referenceDataset.destination_profiles.find((candidate) => candidate.id === id);
  return NextResponse.json({ image_references: profile?.image_references ?? [] });
}
