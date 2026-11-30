import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { safeRedirectPath } from "@/lib/security";

export async function GET(request: Request) {
  const url = new URL(request.url),
    code = url.searchParams.get("code"),
    next = safeRedirectPath(url.searchParams.get("next"), url.origin);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!code || !supabaseUrl || !key)
    return NextResponse.redirect(new URL("/?auth=setup", url.origin));
  const jar = await cookies(),
    supabase = createServerClient(supabaseUrl, key, {
      cookies: {
        getAll() {
          return jar.getAll();
        },
        setAll(values) {
          values.forEach(({ name, value, options }) =>
            jar.set(name, value, options),
          );
        },
      },
    });
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return NextResponse.redirect(
    new URL(error ? "/?auth=error" : next, url.origin),
  );
}
