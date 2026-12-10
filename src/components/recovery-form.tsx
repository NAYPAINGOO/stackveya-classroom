"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, updatePassword } from "@/app/auth/actions";

export function RecoveryForm({ mode }: { mode: "request" | "update" }) {
  const [state, action, pending] = useActionState(mode === "request" ? requestPasswordReset : updatePassword, {});
  const isRequest = mode === "request";
  return <main className="grid min-h-screen place-items-center px-5 py-12"><div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60">
    <Link href="/sign-in" className="text-sm font-semibold text-indigo-700">← Back to sign in</Link><p className="mt-8 text-xs font-bold uppercase tracking-widest text-indigo-700">Account recovery</p><h1 className="mt-2 text-3xl font-bold">{isRequest ? "Reset your password" : "Choose a new password"}</h1>
    <p className="mt-3 text-sm leading-6 text-slate-600">{isRequest ? "Enter your account email. If a matching account exists, we’ll send a recovery link." : "Open this screen from your email recovery link, then enter a new password."}</p>
    <form action={action} className="mt-7 space-y-4">{isRequest ? <div><label className="block text-sm font-semibold" htmlFor="recovery-email">Email address</label><input className="input-field mt-1 w-full" id="recovery-email" name="email" type="email" autoComplete="email" maxLength={254} required/></div> : <><div><label className="block text-sm font-semibold" htmlFor="new-password">New password</label><input className="input-field mt-1 w-full" id="new-password" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={128} required/></div><div><label className="block text-sm font-semibold" htmlFor="confirm-password">Confirm password</label><input className="input-field mt-1 w-full" id="confirm-password" name="confirm_password" type="password" autoComplete="new-password" minLength={10} maxLength={128} required/></div></>}
      {state.error && <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{state.error}</p>}
      {state.message && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{state.message}</p>}
      <button disabled={pending} className="primary-btn w-full disabled:opacity-50">{pending ? "Please wait…" : isRequest ? "Send recovery email" : "Save new password"}</button></form>
  </div></main>;
}
