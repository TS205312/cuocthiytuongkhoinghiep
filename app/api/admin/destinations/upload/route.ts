import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** @deprecated Use /api/admin/destination-media; uploads must enter rights review. */
export async function POST() {
  return NextResponse.json(
    { error: "This upload route is retired. Use the destination image library so every image enters license review." },
    { status: 410 },
  );
}
