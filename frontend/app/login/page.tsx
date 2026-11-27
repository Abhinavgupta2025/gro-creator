"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle, ArrowRight, ShieldCheck, UserCheck, Briefcase } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const redirectParam = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  // 1. If already signed in, automatically redirect based on role
  useEffect(() => {
    fetch(`${API_BASE}/api/v1/auth/session`, { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (json?.data?.authenticated && json?.data?.user) {
          const user = json.data.user;
          if (user.role === "ADMIN") {
            router.replace(redirectParam?.startsWith("/admin") ? redirectParam : "/admin");
          } else if (user.role === "BRAND") {
            router.replace(redirectParam && !redirectParam.startsWith("/admin") ? redirectParam : "/dashboard");
          } else {
            // Creator
            const fallback = json.data.redirectUrl || "/account/application";
            router.replace(redirectParam && !redirectParam.startsWith("/admin") ? redirectParam : fallback);
          }
        } else {
          setCheckingSession(false);
        }
      })
      .catch(() => {
        setCheckingSession(false);
      });
  }, [router, redirectParam]);

  // 2. Pre-fill email from landing modal if present
  useEffect(() => {
    if (typeof window !== "undefined") {
      const prefill = sessionStorage.getItem("grovyn_prefill_email");
      if (prefill) {
        setEmail(prefill);
        sessionStorage.removeItem("grovyn_prefill_email");
      }
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!password || password.length < 1) {
      nextErrors.password = "Password is required.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const json = await res.json().catch(() => ({}));

      if (res.status === 403 && json?.error?.code === "ACCOUNT_NOT_CLAIMED") {
        setError("Please activate your account using the link sent to your email. Check your inbox for the activation email.");
        setSubmitting(false);
        return;
      }

      if (res.status === 401 || !res.ok) {
        setError(json?.error?.message ?? "That email or password is not correct.");
        setSubmitting(false);
        return;
      }

      // 3. Role-Based Routing Destination
      const user = json?.data?.user;
      const serverRedirect = json?.data?.redirectUrl;

      let destination = serverRedirect;

      if (user?.role === "ADMIN") {
        // Admin always routes to admin console (or requested admin sub-route)
        destination = redirectParam?.startsWith("/admin") ? redirectParam : "/admin";
      } else if (user?.role === "BRAND") {
        // Brand routes to dashboard / opportunities
        destination = redirectParam && !redirectParam.startsWith("/admin") ? redirectParam : (serverRedirect || "/dashboard");
      } else {
        // Creator routes to tracker or creator dashboard
        if (redirectParam && !redirectParam.startsWith("/admin")) {
          destination = redirectParam;
        } else {
          destination = serverRedirect || "/account/application";
        }
      }

      router.push(destination);
    } catch {
      setError("Could not reach the server. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-[#FF4B1F]" />
        <p className="text-xs text-[#767167]">Checking authentication status…</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Role Notice */}
      <div className="p-3 bg-[#FAF6EE] border border-[#141413]/20 rounded-xl text-[11px] text-[#767167] flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-[#141413]">
          <ShieldCheck className="size-3.5 text-[#2538F5]" />
          <span>Unified Access</span>
        </div>
        <span>Creator • Brand • Administrator</span>
      </div>

      {error && (
        <div className="p-4 bg-[#FEF2F2] border-2 border-[#B91C1C] rounded-xl flex items-start gap-3 text-sm">
          <AlertCircle className="w-4 h-4 text-[#B91C1C] mt-0.5 shrink-0" />
          <p className="text-[#991B1B]">{error}</p>
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="block text-xs font-bold text-[#141413] mb-1.5">
          Email address <span className="text-[#FF4B1F]">*</span>
        </label>
        <input
          id="login-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@grovyn.in or you@example.com"
          autoComplete="email"
          className="w-full px-4 py-3 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-xl focus:outline-none focus:border-[#2538F5]"
        />
        {fieldErrors.email && (
          <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">{fieldErrors.email}</p>
        )}
      </div>

      <div>
        <label htmlFor="login-password" className="block text-xs font-bold text-[#141413] mb-1.5">
          Password <span className="text-[#FF4B1F]">*</span>
        </label>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            autoComplete="current-password"
            className="w-full px-4 py-3 pr-11 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-xl focus:outline-none focus:border-[#2538F5]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#767167]"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {fieldErrors.password && (
          <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">{fieldErrors.password}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full hover:bg-[#2538F5] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        {submitting ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
        ) : (
          <>Sign In to Your Account <ArrowRight className="w-4 h-4" /></>
        )}
      </button>

      <div className="flex items-center justify-between text-xs pt-1">
        <Link href="/" className="text-[#767167] hover:text-[#2538F5] underline underline-offset-4">
          ← Back to homepage
        </Link>
        <Link href="/" className="text-[#767167] hover:text-[#141413] underline underline-offset-4">
          Apply as a creator
        </Link>
      </div>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F2ECE1] text-[#141413] flex flex-col justify-between">
      <header className="border-b-2 border-[#141413] bg-[#F2ECE1]">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-display text-xl font-extrabold tracking-[-0.03em]">
            GROVYN<span className="text-[#FF4B1F]">.</span>
          </Link>
          <span className="text-xs font-bold text-[#767167]">Network Portal</span>
        </div>
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-12 space-y-6">
        <div>
          <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#FF4B1F]">
            Grovyn Creator Network
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-tight mt-1">
            Sign In
          </h1>
          <p className="text-sm text-[#767167] mt-2">
            Access your creator status, brand workspace, or moderation console.
          </p>
        </div>

        <div className="p-6 bg-white border-2 border-[#141413] rounded-2xl shadow-[4px_4px_0px_#141413]">
          <Suspense fallback={<div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-[#767167]" /></div>}>
            <LoginForm />
          </Suspense>
        </div>

        <p className="text-center text-sm text-[#767167]">
          Not a member yet?{" "}
          <Link href="/" className="font-semibold text-[#141413] underline underline-offset-4 hover:text-[#2538F5]">
            Apply for Founding Access →
          </Link>
        </p>
      </main>

      <footer className="border-t border-[#141413]/20 py-4 text-center text-xs text-[#767167]">
        Grovyn Creator Network • Secure Role-Based Access
      </footer>
    </div>
  );
}
