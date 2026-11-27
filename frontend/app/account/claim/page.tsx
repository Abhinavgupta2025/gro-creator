"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

function ClaimForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  if (!token) {
    return (
      <div className="p-6 bg-white border-2 border-[#B91C1C] rounded-2xl shadow-[4px_4px_0px_#B91C1C]">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#B91C1C] mt-0.5 shrink-0" />
          <div>
            <p className="font-bold text-[#141413]">Invalid activation link</p>
            <p className="text-sm text-[#767167] mt-1">
              This link is missing its activation token. Please use the link sent to your email,
              or{" "}
              <Link href="/" className="underline font-semibold text-[#141413]">
                return to the homepage
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldError(null);

    if (password.length < 8) {
      setFieldError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setFieldError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/claim`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json?.error?.message ?? "Activation failed. The link may have expired.");
      }

      setSuccess(true);
      // Redirect to application status after 2 seconds
      setTimeout(() => {
        const redirectTo = json?.data?.redirectUrl ?? "/account/application";
        router.push(redirectTo);
      }, 2000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="p-6 bg-[#F0FDF4] border-2 border-[#15803D] rounded-2xl shadow-[4px_4px_0px_#15803D] text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
        <p className="font-bold text-lg text-[#141413]">Account activated!</p>
        <p className="text-sm text-[#767167]">Taking you to your application dashboard…</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="p-4 bg-[#FEF2F2] border-2 border-[#B91C1C] rounded-xl flex items-start gap-3 text-sm">
          <AlertCircle className="w-4 h-4 text-[#B91C1C] mt-0.5 shrink-0" />
          <p className="text-[#991B1B]">{error}</p>
        </div>
      )}

      <div>
        <label htmlFor="password" className="block text-xs font-bold text-[#141413] mb-1.5">
          Set your password <span className="text-[#FF4B1F]">*</span>
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className="w-full px-4 py-3 pr-11 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-xl focus:outline-none focus:border-[#2538F5]"
            required
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#767167]"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="confirm-password" className="block text-xs font-bold text-[#141413] mb-1.5">
          Confirm password <span className="text-[#FF4B1F]">*</span>
        </label>
        <input
          id="confirm-password"
          type={showPassword ? "text" : "password"}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
          className="w-full px-4 py-3 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-xl focus:outline-none focus:border-[#2538F5]"
          required
          autoComplete="new-password"
        />
        {fieldError && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-[#B91C1C]">
            {fieldError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full hover:bg-[#2538F5] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {submitting ? "Activating…" : "Activate My Account"}
      </button>

      <p className="text-center text-xs text-[#767167]">
        Link expired?{" "}
        <Link href="/" className="font-semibold text-[#141413] underline underline-offset-4">
          Return to homepage
        </Link>
      </p>
    </form>
  );
}

export default function ClaimPage() {
  return (
    <div className="min-h-screen bg-[#F2ECE1] text-[#141413] flex flex-col">
      <header className="border-b-2 border-[#141413] bg-[#F2ECE1]">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-display text-xl font-extrabold tracking-[-0.03em]">
            GROVYN
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-12 space-y-6">
        <div>
          <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#FF4B1F]">
            Account Activation
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-tight mt-1">
            Set your password
          </h1>
          <p className="text-sm text-[#767167] mt-2">
            Choose a password to secure your Grovyn creator account.
          </p>
        </div>

        <div className="p-6 bg-white border-2 border-[#141413] rounded-2xl shadow-[4px_4px_0px_#141413]">
          <Suspense fallback={<div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-[#767167]" /></div>}>
            <ClaimForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
