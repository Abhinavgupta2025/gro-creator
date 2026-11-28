"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState, useTransition, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { api, type QueueStatus } from "@/lib/api";
import {
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  HelpCircle,
  Bookmark,
} from "lucide-react";

function WaitingRoomContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialRef = searchParams.get("ref");

  const [queueRef, setQueueRef] = useState<string>(initialRef || "");
  const [status, setStatus] = useState<QueueStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [savedLocally, setSavedLocally] = useState<boolean>(false);

  // If user visits without a ref, check or join
  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        if (initialRef) {
          const res = await api.waitingRoom.getStatus(initialRef);
          setStatus(res);
          localStorage.setItem("grovyn_queue_ref", initialRef);
        } else {
          // Check local storage first
          const saved = localStorage.getItem("grovyn_queue_ref");
          if (saved) {
            setQueueRef(saved);
            const res = await api.waitingRoom.getStatus(saved);
            setStatus(res);
          } else {
            // Join queue
            const res = await api.waitingRoom.join({});
            setStatus(res);
            setQueueRef(res.queueReference);
            localStorage.setItem("grovyn_queue_ref", res.queueReference);
            router.replace(`/waiting-room?ref=${res.queueReference}`);
          }
        }
      } catch (err: any) {
        setError(err.message || "Failed to load waiting room status.");
      } finally {
        setLoading(false);
      }
    }
    void init();
  }, [initialRef, router]);

  const refreshStatus = () => {
    if (!queueRef) return;
    startTransition(async () => {
      try {
        const res = await api.waitingRoom.getStatus(queueRef);
        setStatus(res);
        if (res.isAdmitted && res.admissionToken) {
          // Token is saved, user can proceed to onboarding
          localStorage.setItem("grovyn_admission_token", res.admissionToken);
        }
      } catch (err: any) {
        setError(err.message || "Failed to refresh queue position.");
      }
    });
  };

  const bookmarkQueue = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setSavedLocally(true);
      setTimeout(() => setSavedLocally(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-sand-50 text-ink-900 flex flex-col justify-between">
      {/* ── Top Header ──────────────────────────────────────── */}
      <header className="border-b border-sand-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/">
            <Logo subtitle="Virtual Waiting Room" />
          </Link>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
              Admission Control Active
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Waiting Card ───────────────────────────────── */}
      <main className="max-w-xl w-full mx-auto px-4 py-12 flex-1 flex flex-col justify-center">
        <div className="bg-white rounded-3xl border border-sand-200 shadow-sm p-8 sm:p-10 text-center">
          {loading ? (
            <div className="py-12 space-y-4">
              <div className="size-12 rounded-full border-3 border-emerald-600 border-t-transparent animate-spin mx-auto" />
              <p className="text-sm text-ink-500 font-medium">Connecting to admissions queue…</p>
            </div>
          ) : error ? (
            <div className="py-8 space-y-4">
              <AlertCircle className="size-12 text-rose-500 mx-auto" />
              <h2 className="text-lg font-bold text-ink-950">Unable to load queue status</h2>
              <p className="text-sm text-ink-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 rounded-lg bg-sand-100 hover:bg-sand-200 text-xs font-semibold text-ink-800"
              >
                Try Again
              </button>
            </div>
          ) : status?.isAdmitted ? (
            /* ── ADMITTED STATE ── */
            <div className="space-y-6">
              <div className="size-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="size-8" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-950">
                  {status.headline}
                </h1>
                <p className="mt-3 text-sm text-ink-600 leading-relaxed max-w-md mx-auto">
                  {status.supportingText}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-left">
                <div className="flex justify-between items-center text-xs text-emerald-800 font-semibold mb-1">
                  <span>QUEUE REFERENCE</span>
                  <span className="font-mono">{status.queueReference}</span>
                </div>
                <div className="text-xs text-emerald-700">
                  Admission pass active. You can now complete your onboarding without delay.
                </div>
              </div>

              <Link
                href={`/onboarding?token=${status.admissionToken || ""}`}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow-md transition-colors"
              >
                Proceed to Creator Onboarding
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            /* ── WAITING IN QUEUE STATE ── */
            <div className="space-y-6">
              <div className="size-16 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center mx-auto shadow-2xs">
                <Clock className="size-8 animate-pulse" />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-950">
                  &ldquo;Great things take a little time.&rdquo;
                </h1>
                <p className="mt-3 text-sm text-ink-600 leading-relaxed max-w-md mx-auto">
                  We&apos;re currently welcoming creators in batches to give everyone a smooth onboarding experience. Your place in the queue is being managed, and we&apos;ll let you know when you can continue.
                </p>
              </div>

              {/* Queue Position Card */}
              <div className="p-6 rounded-2xl bg-sand-50 border border-sand-200 text-center">
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-500 mb-1">
                  CURRENT POSITION IN QUEUE
                </div>
                <div className="text-4xl sm:text-5xl font-black text-ink-950 font-mono tracking-tight my-2">
                  #{status?.position || "—"}
                </div>
                <div className="flex items-center justify-center gap-4 text-xs font-medium text-ink-600 mt-3 pt-3 border-t border-sand-200">
                  <span>Reference: <strong className="font-mono text-ink-900">{status?.queueReference}</strong></span>
                  <span>•</span>
                  <span>Status: <strong className="text-amber-700 font-semibold">In Queue</strong></span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={refreshStatus}
                  disabled={isPending}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sand-100 hover:bg-sand-200 text-ink-900 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`size-3.5 ${isPending ? "animate-spin" : ""}`} />
                  Refresh status
                </button>

                <button
                  type="button"
                  onClick={bookmarkQueue}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-sand-200 hover:bg-sand-50 text-ink-800 font-semibold text-xs transition-colors cursor-pointer"
                >
                  <Bookmark className="size-3.5" />
                  {savedLocally ? "Link copied!" : "Save & return later"}
                </button>
              </div>

              <div className="pt-4 border-t border-sand-200 text-xs text-ink-500 flex flex-col sm:flex-row items-center justify-between gap-2">
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
                <a
                  href="mailto:tech@grovyn.in?subject=Waiting Room Inquiry"
                  className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-medium"
                >
                  <HelpCircle className="size-3.5" /> Contact support
                </a>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="border-t border-sand-200 bg-white py-4 text-center text-xs text-ink-500">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Grovyn Creator Network Admission Engine</span>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-ink-900">Landing Page</Link>
            <Link href="/creators" className="hover:text-ink-900">Explore Creators</Link>
            <Link href="/privacy" className="hover:text-ink-900">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function WaitingRoomPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="size-10 rounded-full border-3 border-emerald-600 border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-ink-500 font-medium">Loading waiting room…</p>
        </div>
      </div>
    }>
      <WaitingRoomContent />
    </Suspense>
  );
}
