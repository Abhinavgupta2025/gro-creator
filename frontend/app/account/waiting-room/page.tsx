"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, RefreshCw, CheckCircle2, Loader2, ArrowRight } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

interface AdmissionStatus {
  inWaitingRoom: boolean;
  status: string;
  queueNumber?: number;
  estimatedWaitMinutes?: number;
  admittedAt?: string | null;
}

export default function WaitingRoomPage() {
  const [data, setData] = useState<AdmissionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  async function loadStatus() {
    try {
      const res = await fetch(`${API_BASE}/api/v1/me/admission`, {
        credentials: "include",
      });
      if (res.status === 401) {
        setError("Please sign in to view your waiting room status.");
        setLoading(false);
        return;
      }
      if (!res.ok) throw new Error("Failed to load status.");
      const json = await res.json();
      setData(json.data);
      setLastRefreshed(new Date());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadStatus();
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => { void loadStatus(); }, 30_000);
    return () => clearInterval(interval);
  }, []);

  const isAdmitted = data?.status === "ADMITTED";

  return (
    <div className="min-h-screen bg-[#F2ECE1] text-[#141413]">
      <header className="border-b-2 border-[#141413] bg-[#F2ECE1]">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-display text-xl font-extrabold tracking-[-0.03em]">
            GROVYN
          </Link>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#D6F836] border border-[#141413] animate-pulse" />
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#767167]">
              Waiting Room
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-12 space-y-6">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#767167]" />
          </div>
        )}

        {error && !loading && (
          <div className="p-5 bg-white border-2 border-[#141413] rounded-2xl shadow-[4px_4px_0px_#141413]">
            <p className="font-bold text-[#141413]">{error}</p>
            {error.includes("sign in") && (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 mt-3 px-5 py-2.5 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full hover:bg-[#2538F5] transition-colors"
              >
                Sign In <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}

        {data && !loading && (
          <>
            {isAdmitted ? (
              <div className="p-6 bg-[#F0FDF4] border-2 border-[#15803D] rounded-2xl shadow-[4px_4px_0px_#15803D] text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#15803D] mx-auto" />
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#141413]">You&apos;re in!</p>
                  <p className="text-sm text-[#767167] mt-1">Your spot in Grovyn has been confirmed.</p>
                </div>
                <Link
                  href="/account/application"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full hover:bg-[#15803D] transition-colors"
                >
                  View Application <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="p-6 bg-white border-2 border-[#141413] rounded-2xl shadow-[4px_4px_0px_#141413] space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 rounded-full bg-[#D6F836] border-2 border-[#141413] flex items-center justify-center mx-auto">
                    <Clock className="w-8 h-8 text-[#141413]" />
                  </div>
                  <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">You&apos;re in the queue</p>
                  <p className="text-sm text-[#767167]">
                    We&apos;re reviewing applications in order. You&apos;ll get an email when it&apos;s your turn.
                  </p>
                </div>

                {data.queueNumber && (
                  <div className="p-4 bg-[#F2ECE1] border-2 border-[#141413] rounded-xl text-center">
                    <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#767167]">Queue Position</p>
                    <p className="font-display text-5xl font-extrabold text-[#141413] mt-1">#{data.queueNumber}</p>
                    {data.estimatedWaitMinutes && (
                      <p className="text-xs text-[#767167] mt-1">
                        Est. wait: ~{data.estimatedWaitMinutes} minutes
                      </p>
                    )}
                  </div>
                )}

                <button
                  onClick={() => { setLoading(true); void loadStatus(); }}
                  className="w-full py-2.5 text-sm font-semibold text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-full hover:bg-[#D6F836] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh Status
                </button>

                <p className="text-center text-xs text-[#767167]">
                  Auto-refreshes every 30 seconds · Last checked{" "}
                  {lastRefreshed.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            )}

            <div className="text-center">
              <Link
                href="/account/application"
                className="text-sm font-semibold text-[#141413] underline underline-offset-4 hover:text-[#2538F5]"
              >
                ← Back to application status
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
