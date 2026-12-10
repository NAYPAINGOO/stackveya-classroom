"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const credentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(8).max(128),
});

export type AuthState = { error?: string; message?: string };

function trustedAppUrl() {
  // APP_URL is the stable production origin. On Vercel Preview deployments,
  // fall back to the deployment-specific VERCEL_URL so auth links return to
  // the deployment that initiated sign-up. Locally use localhost.
  const vercelOrigin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined;
  const configured = process.env.APP_URL?.trim() || vercelOrigin || "http://localhost:3000";
  const url = new URL(configured);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error("APP_URL must be your trusted application origin.");
  }
  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") {
    throw new Error("APP_URL must use HTTPS in production.");
  }
  return url.origin;
}

function authFailureMessage(action: "sign-in" | "sign-up", error: { code?: string; status?: number }) {
  const code = error.code ?? "unknown_error";
  if (action === "sign-up") {
    if (code === "user_already_exists" || code === "email_exists") return "An account with this email already exists. Sign in or reset your password.";
    if (code === "signup_disabled") return "New registrations are disabled in the authentication settings.";
    if (code === "email_address_invalid") return "This email address is invalid. Check it and try again.";
    if (code === "weak_password") return "Choose a stronger password that meets the password requirements.";
    if (code === "over_email_send_rate_limit") return "Too many registration emails were requested. Wait before trying again, or configure SMTP.";
    if (code === "email_provider_disabled") return "Email/password registration is disabled in the authentication provider settings.";
    return `Registration failed (${code}). Check the Supabase Auth logs for this error.`;
  }
  if (code === "invalid_credentials") return "Email or password is incorrect. Try again or reset your password.";
  if (code === "email_not_confirmed") return "This account still needs email confirmation before signing in.";
  if (code === "user_banned") return "This account is currently disabled. Contact the platform administrator.";
  return `Sign-in failed (${code}). Check the Supabase Auth logs for this error.`;
}

export async function signIn(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentialsSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter a valid email and a password of at least 8 characters." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    console.error("[StackVeya auth] sign-in failed", { code: error.code, status: error.status });
    return { error: authFailureMessage("sign-in", error) };
  }
  redirect("/dashboard");
}

export async function signUp(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentialsSchema.extend({ name: z.string().trim().min(1).max(80) }).safeParse({
    email: formData.get("email"), password: formData.get("password"), name: formData.get("name"),
  });
  if (!parsed.success) return { error: "Enter your name, a valid email and a password of at least 8 characters." };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.name },
      emailRedirectTo: `${trustedAppUrl()}/auth/callback`,
    },
  });
  if (error) {
    console.error("[StackVeya auth] sign-up failed", { code: error.code, status: error.status });
    return { error: authFailureMessage("sign-up", error) };
  }
  // When email confirmation is disabled for a controlled smoke test, Supabase
  // returns a session immediately. Send the learner straight into the app.
  if (data.session) redirect("/dashboard?message=Account%20created");
  redirect("/sign-in?message=Check%20your%20email%20to%20confirm%20your%20account.");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/sign-in");
}

export async function requestPasswordReset(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const email = z.email().max(254).safeParse(formData.get("email"));
  if (!email.success) return { error: "Enter a valid email address." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${trustedAppUrl()}/auth/callback?next=%2Freset-password`,
  });
  if (error) return { error: "Could not process the request right now. Try again later." };
  // Do not disclose whether an account exists for this email address.
  return { message: "If an account exists, you will receive a password-reset email. Check your inbox and spam folder." };
}

export async function updatePassword(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const password = z.string().min(10).max(128).safeParse(formData.get("password"));
  const confirmation = formData.get("confirm_password");
  if (!password.success) return { error: "Use a new password of at least 10 characters." };
  if (password.data !== confirmation) return { error: "The passwords do not match." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Your recovery link is expired or unavailable. Request a new password-reset email." };
  const { error } = await supabase.auth.updateUser({ password: password.data });
  if (error) return { error: "Could not change the password. Request a fresh recovery link and try again." };
  redirect("/dashboard?message=Password%20updated");
}
