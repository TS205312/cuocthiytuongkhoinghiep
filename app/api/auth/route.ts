import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export const runtime = "nodejs";
function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin"),
    host =
      request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
async function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const jar = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return jar.getAll();
      },
      setAll(values) {
        try {
          values.forEach(({ name, value, options }) =>
            jar.set(name, value, options),
          );
        } catch {}
      },
    },
  });
}
export async function GET() {
  const supabase = await client();
  if (!supabase) return NextResponse.json({ configured: false, user: null });
  const { data, error } = await supabase.auth.getUser();
  if (error) return NextResponse.json({ configured: true, user: null });
  return NextResponse.json({
    configured: true,
    user: data.user
      ? {
          id: data.user.id,
          email: data.user.email,
          user_metadata: data.user.user_metadata,
        }
      : null,
  });
}
export async function POST(request: Request) {
  if (!isSameOrigin(request))
    return NextResponse.json(
      { error: "Cross-origin request rejected." },
      { status: 403 },
    );
  const body = (await request.json().catch(() => null)) as {
    action?: string;
    email?: string;
    password?: string;
  } | null;
  if (
    !body ||
    !(
      ["signin", "signup", "signout", "reset", "update-password"] as const
    ).includes(body.action as "signin")
  )
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const supabase = await client();
  if (!supabase)
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      },
      { status: 503 },
    );
  if (body.action === "signout") {
    const { error } = await supabase.auth.signOut();
    if (error)
      return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ user: null });
  }
  if (body.action === "reset") {
    if (
      typeof body.email !== "string" ||
      body.email.length > 254 ||
      !/^\S+@\S+\.\S+$/.test(body.email)
    )
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 },
      );
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
    const { error } = await supabase.auth.resetPasswordForEmail(body.email, {
      redirectTo: `${appUrl}/auth/callback?next=/reset-password`,
    });
    if (error)
      return NextResponse.json(
        {
          error:
            "Password reset is temporarily unavailable. Please try again later.",
        },
        { status: 503 },
      );
    return NextResponse.json({
      message:
        "If that address has an account, password reset instructions have been sent.",
    });
  }
  if (body.action === "update-password") {
    if (
      typeof body.password !== "string" ||
      body.password.length < 8 ||
      body.password.length > 128
    )
      return NextResponse.json(
        { error: "Password must be between 8 and 128 characters." },
        { status: 400 },
      );
    const {
      data: { user },
      error: sessionError,
    } = await supabase.auth.getUser();
    if (sessionError || !user)
      return NextResponse.json(
        { error: "Open the password reset link from your email first." },
        { status: 401 },
      );
    const { data, error } = await supabase.auth.updateUser({
      password: body.password,
    });
    if (error)
      return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({
      user: data.user
        ? {
            id: data.user.id,
            email: data.user.email,
            user_metadata: data.user.user_metadata,
          }
        : null,
    });
  }
  if (
    typeof body.email !== "string" ||
    typeof body.password !== "string" ||
    body.email.length > 254 ||
    body.password.length < 8 ||
    body.password.length > 128
  )
    return NextResponse.json(
      {
        error:
          "Enter a valid email and a password between 8 and 128 characters.",
      },
      { status: 400 },
    );
  if (body.action === "signup") {
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
    const { data, error } = await supabase.auth.signUp({
      email: body.email,
      password: body.password,
      options: { emailRedirectTo: `${appUrl}/auth/callback` },
    });
    if (error)
      return NextResponse.json({ error: error.message }, { status: 400 });
    if (!data.session)
      return NextResponse.json({
        user: null,
        message: "Check your email to confirm the account before signing in.",
      });
    return NextResponse.json({
      user: data.user
        ? {
            id: data.user.id,
            email: data.user.email,
            user_metadata: data.user.user_metadata,
          }
        : null,
    });
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: body.email,
    password: body.password,
  });
  if (error)
    return NextResponse.json({ error: error.message }, { status: 401 });
  return NextResponse.json({
    user: data.user
      ? {
          id: data.user.id,
          email: data.user.email,
          user_metadata: data.user.user_metadata,
        }
      : null,
  });
}
