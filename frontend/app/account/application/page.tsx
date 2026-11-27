"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, AlertCircle, Info, ArrowRight, Loader2 } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

interface ApplicationStatus {
  id: string;
  reference: string;
  status: string;
  fullName: string;
  email: string;
  primaryCategory: string;
  locationLabel: string;
  instagramHandle: string | null;
  submittedAt: string;
  history: { toStatus: string; createdAt: string; note: string | null }[];
  openInfoRequest: { id: string; message: string; requestedAt: string } | null;
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: string }> = {
  SUBMITTED: { label: "Application Received", color: "text-[#2538F5]", icon: "⏳" },
  UNDER_REVIEW: { label: "Under Review", color: "text-[#FF4B1F]", icon: "🔍" },
  ADDITIONAL_INFORMATION_REQUIRED: { label: "Additional Info Needed", color: "text-[#B45309]", icon: "📋" },
  WAITING_FOR_CAPACITY: { label: "In Waiting Room", color: "text-[#767167]", icon: "🕐" },
  APPROVED: { label: "Application Approved!", color: "text-[#15803D]", icon: "🎉" },
  REJECTED: { label: "Not Moving Forward", color: "text-[#B91C1C]", icon: "✕" },
};

export default function ApplicationStatusPage() {
  const [data, setData] = useState<ApplicationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [infoResponse, setInfoResponse] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [infoSubmitted, setInfoSubmitted] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/api/v1/me/application`, {
          credentials: "include",
        });
        if (res.status === 401) {
          setError("Please sign in to view your application status.");
          setLoading(false);
          return;
        }
        if (res.status === 404) {
          setError("No application found for this account.");
          setLoading(false);
          return;
        }
        if (!res.ok) {
          throw new Error("Failed to load application status.");
        }
        const json = await res.json();
        setData(json.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleInfoSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!data?.openInfoRequest || !infoResponse.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/me/application/info-response`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          infoRequestId: data.openInfoRequest.id,
          responseText: infoResponse.trim(),
        }),
      });
      if (res.ok) {
        setInfoSubmitted(true);
        const json = await res.json();
        setData((prev) => prev ? { ...prev, status: json.data.status, openInfoRequest: null } : prev);
      }
    } catch {
      // silent
    } finally {
      setSubmitting(false);
    }
  }

  const statusMeta = data ? STATUS_LABELS[data.status] ?? { label: data.status, color: "text-[#141413]", icon: "•" } : null;

  return (
    <div className="min-h-screen bg-[#F2ECE1] text-[#141413]">
      {/* Header */}
      <header className="border-b-2 border-[#141413] bg-[#F2ECE1]">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-display text-xl font-extrabold tracking-[-0.03em]">
            GROVYN
          </Link>
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#767167]">
            Application Status
          </span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#767167]" />
          </div>
        )}

        {error && !loading && (
          <div className="p-5 bg-white border-2 border-[#141413] rounded-2xl shadow-[4px_4px_0px_#141413] space-y-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#FF4B1F] mt-0.5 shrink-0" />
              <div>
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
            </div>
          </div>
        )}

        {data && statusMeta && (
          <>
            {/* Reference + Status card */}
            <div className="p-6 bg-white border-2 border-[#141413] rounded-2xl shadow-[4px_4px_0px_#141413] space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#767167]">
                    Application Reference
                  </p>
                  <p className="font-mono text-2xl font-extrabold text-[#141413] mt-0.5">
                    {data.reference}
                  </p>
                </div>
                <div className={`text-right ${statusMeta.color}`}>
                  <p className="text-2xl">{statusMeta.icon}</p>
                  <p className="font-bold text-sm mt-0.5">{statusMeta.label}</p>
                </div>
              </div>

              <div className="border-t border-[#DED7C9] pt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#767167]">Name</p>
                  <p className="font-semibold mt-0.5">{data.fullName}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#767167]">Category</p>
                  <p className="font-semibold mt-0.5">{data.primaryCategory}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#767167]">Location</p>
                  <p className="font-semibold mt-0.5">{data.locationLabel}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#767167]">Submitted</p>
                  <p className="font-semibold mt-0.5">
                    {new Date(data.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
              </div>
            </div>

            {/* Info Request section */}
            {data.openInfoRequest && !infoSubmitted && (
              <div className="p-5 bg-[#FFF9EC] border-2 border-[#B45309] rounded-2xl shadow-[4px_4px_0px_#B45309] space-y-4">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-[#B45309] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#B45309]">
                      Additional Information Requested
                    </p>
                    <p className="mt-2 text-sm leading-[1.65] text-[#141413]">{data.openInfoRequest.message}</p>
                  </div>
                </div>
                <form onSubmit={handleInfoSubmit} className="space-y-3">
                  <textarea
                    rows={4}
                    value={infoResponse}
                    onChange={(e) => setInfoResponse(e.target.value)}
                    placeholder="Your response..."
                    className="w-full px-4 py-3 text-sm bg-white border-2 border-[#141413] rounded-xl resize-none focus:outline-none"
                    required
                  />
                  <button
                    type="submit"
                    disabled={submitting || !infoResponse.trim()}
                    className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full hover:bg-[#2538F5] transition-colors disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    Submit Response
                  </button>
                </form>
              </div>
            )}

            {infoSubmitted && (
              <div className="p-4 bg-[#F0FDF4] border-2 border-[#15803D] rounded-xl flex items-center gap-3 text-sm">
                <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
                <p className="font-semibold text-[#15803D]">Response submitted — your application is back under review.</p>
              </div>
            )}

            {/* Approval actions */}
            {data.status === "APPROVED" && (
              <div className="p-5 bg-[#F0FDF4] border-2 border-[#15803D] rounded-2xl shadow-[4px_4px_0px_#15803D] space-y-3">
                <p className="font-bold text-[#15803D] text-lg">🎉 You&apos;re approved!</p>
                <p className="text-sm text-[#141413] leading-[1.65]">
                  Your creator profile is ready to set up. Complete your profile to go live on the Grovyn network.
                </p>
                <Link
                  href="/dashboard/setup"
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full hover:bg-[#15803D] transition-colors"
                >
                  Set Up Your Profile <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            {/* Timeline */}
            <div className="p-5 bg-white border-2 border-[#141413] rounded-2xl shadow-[4px_4px_0px_#141413] space-y-4">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#767167]">Timeline</p>
              <ol className="relative pl-5 border-l-2 border-[#DED7C9] space-y-4">
                {data.history.map((h, idx) => (
                  <li key={idx} className="relative">
                    <span className="absolute -left-[22px] top-1 w-3 h-3 rounded-full bg-[#D6F836] border-2 border-[#141413]" />
                    <p className="font-semibold text-sm text-[#141413]">
                      {STATUS_LABELS[h.toStatus]?.label ?? h.toStatus}
                    </p>
                    {h.note && <p className="text-xs text-[#767167] mt-0.5">{h.note}</p>}
                    <p className="text-xs text-[#767167] mt-0.5">
                      {new Date(h.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Help */}
            <div className="p-4 bg-[#FAF6EE] border border-[#DED7C9] rounded-xl text-sm text-[#767167] text-center">
              Questions? Email us at{" "}
              <a href="mailto:hello@grovyn.in" className="font-semibold text-[#141413] underline">
                hello@grovyn.in
              </a>{" "}
              with your reference <span className="font-mono font-bold text-[#141413]">{data.reference}</span>
            </div>
          </>
        )}

        {/* Waiting room link */}
        {data?.status === "WAITING_FOR_CAPACITY" && (
          <div className="p-5 bg-white border-2 border-[#141413] rounded-2xl shadow-[4px_4px_0px_#141413] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-[#767167]" />
              <div>
                <p className="font-bold text-sm">You&apos;re in the waiting room</p>
                <p className="text-xs text-[#767167]">We&apos;ll admit you as capacity opens up.</p>
              </div>
            </div>
            <Link
              href="/account/waiting-room"
              className="text-xs font-semibold text-[#141413] underline underline-offset-4"
            >
              Check position
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
