import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";
  // URL normalization also catches backslash-based protocol-relative redirects.
  const candidate = new URL(next, origin);
  const safeNext = next.startsWith("/") && candidate.origin === origin ? candidate : new URL("/dashboard", origin);
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(safeNext);
  }
  return NextResponse.redirect(new URL("/sign-in?message=Unable%20to%20confirm%20your%20account.", origin));
}
