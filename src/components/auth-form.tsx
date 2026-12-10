"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/app/auth/actions";
import { BrandMark } from "@/components/site/brand";

export function AuthForm({ mode, message }: { mode: "sign-in" | "sign-up"; message?: string }) {
  const action = mode === "sign-in" ? signIn : signUp;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(action, {});
  const isSignUp = mode === "sign-up";
  return <main className="grid min-h-screen place-items-center bg-cream px-5 py-12">
    <div className="w-full max-w-md rounded-3xl border border-sand bg-surface p-8 shadow-xl shadow-[#213147]/5">
      <BrandMark />
      <p className="mt-8 text-xs font-bold uppercase tracking-[.18em] text-[#995C48]">Your learning journey</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{isSignUp ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">{isSignUp ? "Create a workspace to plan, build and learn at your own pace." : "Sign in to continue working on your website project."}</p>
      {message && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      <form action={formAction} className="mt-7 space-y-4">
        {isSignUp && <div><label htmlFor="name" className="mb-1.5 block text-sm font-medium">Your name</label><input id="name" name="name" autoComplete="name" required maxLength={80} className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400" placeholder="Alex Morgan"/></div>}
        <div><label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email address</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={254} className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400" placeholder="you@example.com"/></div>
        <div><label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label><input id="password" name="password" type="password" autoComplete={isSignUp ? "new-password" : "current-password"} required minLength={8} maxLength={128} className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400" placeholder="At least 8 characters"/></div>
        {state.error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}
        <button disabled={pending} className="w-full rounded-xl bg-[#AE6F58] px-5 py-3.5 font-semibold text-white transition hover:bg-[#995C48] disabled:cursor-not-allowed disabled:opacity-60">{pending ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">{isSignUp ? "Already have an account?" : "New to StackVeya?"} <Link className="font-semibold text-[#995C48] hover:underline" href={isSignUp ? "/sign-in" : "/sign-up"}>{isSignUp ? "Sign in" : "Create an account"}</Link></p>
      {!isSignUp && <p className="mt-3 text-center text-sm"><Link href="/forgot-password" className="font-semibold text-indigo-700 hover:underline">Forgot your password?</Link></p>}
    </div>
  </main>;
}
