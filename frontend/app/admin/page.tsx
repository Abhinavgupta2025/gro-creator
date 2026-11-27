"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { api, type AdminMetrics } from "@/lib/api";
import {
  ShieldAlert,
  Users,
  CheckCircle2,
  Clock,
  Briefcase,
  Activity,
  PauseCircle,
  PlayCircle,
  AlertTriangle,
  RotateCcw,
  Search,
  ExternalLink,
  ChevronRight,
  Filter,
} from "lucide-react";

export default function AdminPortalPage() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const [reviewModal, setReviewModal] = useState<{
    open: boolean;
    appId: string;
    applicantName: string;
    action: "APPROVE" | "REJECT" | "REQUEST_INFO";
  }>({ open: false, appId: "", applicantName: "", action: "APPROVE" });
  const [reviewReason, setReviewReason] = useState("");

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.admin.getMetrics().catch(() => null),
      api.admin.listApplications({ status: selectedStatus !== "ALL" ? selectedStatus : undefined, query }).catch(() => ({ applications: [] })),
      api.admin.getEnquiries().catch(() => []),
    ]).then(([metricsData, appsData, enquiriesData]) => {
      if (metricsData) setMetrics(metricsData);
      if (appsData?.applications) setApplications(appsData.applications);
      if (enquiriesData) setEnquiries(enquiriesData);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, [selectedStatus]);

  const handleWaitingRoomAction = (type: "PAUSE" | "RESUME" | "SHUTDOWN" | "RELEASE_BATCH") => {
    startTransition(async () => {
      try {
        await api.admin.waitingRoomAction({ type });
        loadData();
      } catch (err: any) {
        alert(err.message || "Action failed.");
      }
    });
  };

  const handleReviewSubmit = async () => {
    if (!reviewModal.appId) return;
    try {
      await api.admin.reviewApplication(reviewModal.appId, {
        action: reviewModal.action,
        rejectionReason: reviewModal.action === "REJECT" ? reviewReason : undefined,
        notes: reviewModal.action === "REQUEST_INFO" ? reviewReason : undefined,
      });
      setReviewModal({ open: false, appId: "", applicantName: "", action: "APPROVE" });
      setReviewReason("");
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to update application.");
    }
  };

  return (
    <div className="min-h-screen bg-sand-50 text-ink-900 flex flex-col justify-between">
      {/* ── Top Header ──────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-ink-950 text-white border-b border-ink-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-bold text-emerald-400">GROVYN</span>
              <span className="text-xs uppercase tracking-wider text-ink-400 border-l border-ink-800 pl-3">
                Operations & Moderation Console
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-900/60 text-emerald-300 border border-emerald-700/60 font-semibold">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {metrics?.systemHealth?.systemStatus || "Healthy"}
            </span>
            <Link href="/dashboard" className="text-ink-400 hover:text-white">Workspace</Link>
            <Link href="/creators" className="text-ink-400 hover:text-white">Directory</Link>
          </div>
        </div>
      </header>

      {/* ── Main Operations Body ────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-10">
        {/* ── Key Metrics Cards ─────────────────────────────── */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-ink-500 mb-3">Live Platform Metrics</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-2xs">
              <span className="text-xs font-medium text-ink-500">Total Users</span>
              <div className="text-2xl font-black text-ink-950 mt-1">{metrics?.totalUsers ?? "—"}</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-2xs">
              <span className="text-xs font-medium text-ink-500">Approved Creators</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">{metrics?.approvedCreators ?? "—"}</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-2xs">
              <span className="text-xs font-medium text-ink-500">Pending Review</span>
              <div className="text-2xl font-black text-amber-700 mt-1">{metrics?.pendingApprovals ?? "—"}</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-2xs">
              <span className="text-xs font-medium text-ink-500">Waiting Queue Depth</span>
              <div className="text-2xl font-black text-indigo-700 mt-1">{metrics?.queueDepth ?? "—"}</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-2xs">
              <span className="text-xs font-medium text-ink-500">Active Campaigns</span>
              <div className="text-2xl font-black text-ink-950 mt-1">{metrics?.activeCampaigns ?? "—"}</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-2xs">
              <span className="text-xs font-medium text-ink-500">Database Latency</span>
              <div className="text-2xl font-black text-ink-950 mt-1">{metrics?.systemHealth?.databaseLatencyMs ?? "—"}</div>
            </div>
          </div>
        </div>

        {/* ── Admission & Virtual Waiting Room Controls ─────── */}
        <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-ink-950 flex items-center gap-2">
                <Activity className="size-5 text-emerald-700" />
                Virtual Waiting Room & Traffic Protection
              </h2>
              <p className="text-xs text-ink-600 mt-1">
                Safely throttle registration bursts to prevent database saturation and maintain zero downtime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {metrics?.waitingRoom?.isPaused ? (
                <button
                  type="button"
                  onClick={() => handleWaitingRoomAction("RESUME")}
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs cursor-pointer shadow-xs"
                >
                  <PlayCircle className="size-4" /> Resume Registrations
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleWaitingRoomAction("PAUSE")}
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs cursor-pointer shadow-xs"
                >
                  <PauseCircle className="size-4" /> Pause Registrations
                </button>
              )}

              <button
                type="button"
                onClick={() => handleWaitingRoomAction("RELEASE_BATCH")}
                disabled={isPending || (metrics?.queueDepth || 0) === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ink-900 hover:bg-ink-800 text-white font-semibold text-xs cursor-pointer shadow-xs disabled:opacity-40"
              >
                <RotateCcw className="size-4" /> Release Next Batch (10)
              </button>

              <button
                type="button"
                onClick={() => handleWaitingRoomAction("SHUTDOWN")}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold text-xs cursor-pointer"
              >
                <AlertTriangle className="size-4" /> Emergency Stop
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-sand-100 text-xs">
            <div className="p-3.5 rounded-xl bg-sand-50 border border-sand-200">
              <span className="text-ink-500 font-medium">State:</span>
              <div className="font-bold text-ink-950 mt-1">
                {metrics?.waitingRoom?.isEmergencyShutdown
                  ? "EMERGENCY SHUTDOWN"
                  : metrics?.waitingRoom?.isPaused
                  ? "REGISTRATIONS PAUSED"
                  : "AUTO-THROTTLING ACTIVE"}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-sand-50 border border-sand-200">
              <span className="text-ink-500 font-medium">Max Concurrent Sessions:</span>
              <div className="font-bold text-ink-950 mt-1">{metrics?.waitingRoom?.maxConcurrentSessions || 50}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-sand-50 border border-sand-200">
              <span className="text-ink-500 font-medium">Queue Batch Size:</span>
              <div className="font-bold text-ink-950 mt-1">{metrics?.waitingRoom?.queueBatchSize || 5} creators</div>
            </div>
          </div>
        </div>

        {/* ── Creator Application Moderation Table ─────────── */}
        <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-ink-950">Creator Onboarding Moderation</h2>
              <p className="text-xs text-ink-600 mt-0.5">
                Review submitted portfolios, verify identities, and approve profiles for the public directory.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-sand-100 rounded-xl">
              {["ALL", "UNDER_REVIEW", "APPROVED", "REJECTED"].map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedStatus(st)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                    selectedStatus === st ? "bg-white text-ink-950 shadow-2xs" : "text-ink-600 hover:text-ink-950"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sand-50 border-y border-sand-200 text-ink-600 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Category & Location</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200">
                {applications.length > 0 ? (
                  applications.map((app) => (
                    <tr key={app.id} className="hover:bg-sand-50/60 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-ink-950">
                        <div className="flex items-center gap-2.5">
                          {app.profilePhoto ? (
                            <img src={app.profilePhoto} className="size-8 rounded-full object-cover" />
                          ) : (
                            <div className="size-8 rounded-full bg-sand-200 flex items-center justify-center font-bold text-ink-500">
                              {app.fullName.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div>{app.fullName}</div>
                            <div className="text-[11px] text-ink-500 font-normal">{app.user?.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-emerald-800">{app.primaryCategory}</span>
                        <div className="text-[11px] text-ink-500">{app.city}, {app.state}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-ink-600">
                        {app.applicationReference}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            app.registrationState === "APPROVED"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : app.registrationState === "UNDER_REVIEW"
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : app.registrationState === "REJECTED"
                              ? "bg-rose-50 text-rose-800 border border-rose-200"
                              : "bg-sand-100 text-ink-700"
                          }`}
                        >
                          {app.registrationState}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5">
                        <Link
                          href={`/creators/${app.slug}`}
                          target="_blank"
                          className="px-2.5 py-1 rounded-md border border-sand-300 hover:bg-sand-100 text-ink-700 text-[11px] font-semibold"
                        >
                          View
                        </Link>
                        {app.registrationState !== "APPROVED" && (
                          <button
                            onClick={() =>
                              setReviewModal({
                                open: true,
                                appId: app.id,
                                applicantName: app.fullName,
                                action: "APPROVE",
                              })
                            }
                            className="px-2.5 py-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        {app.registrationState !== "REJECTED" && (
                          <button
                            onClick={() =>
                              setReviewModal({
                                open: true,
                                appId: app.id,
                                applicantName: app.fullName,
                                action: "REJECT",
                              })
                            }
                            className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50 text-[11px] font-semibold cursor-pointer"
                          >
                            Reject
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-ink-500">
                      No applications found for the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Brand Enquiries List ──────────────────────────── */}
        <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-ink-950">Brand Collaboration Enquiries</h2>
          <div className="space-y-3">
            {enquiries.length > 0 ? (
              enquiries.map((enq) => (
                <div key={enq.id} className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-ink-950 text-sm">{enq.businessName}</span>
                    <span className="text-ink-500 text-[11px]">{new Date(enq.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="text-ink-600">Contact: {enq.contactPerson} ({enq.email}) • Budget: {enq.budgetRange || "Negotiable"}</div>
                  <p className="text-ink-800 pt-1 leading-relaxed bg-white p-3 rounded-lg border border-sand-200 font-mono text-[11px]">
                    {enq.message}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-ink-500 py-4 text-center">No brand enquiries received yet.</p>
            )}
          </div>
        </div>
      </main>

      {/* ── Review Modal ────────────────────────────────────── */}
      {reviewModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-sand-200 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-ink-950">
              {reviewModal.action} Application: {reviewModal.applicantName}
            </h3>

            {reviewModal.action === "APPROVE" ? (
              <p className="text-xs text-ink-600 leading-relaxed">
                Approving this application will publish the creator&apos;s verified profile in the public directory and grant creator dashboard access.
              </p>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-ink-700 mb-1">
                  Reason / Notes for Applicant *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewReason}
                  onChange={(e) => setReviewReason(e.target.value)}
                  placeholder="Explain reason for rejection or details required…"
                  className="w-full px-3 py-2 rounded-xl border border-sand-300 text-xs focus:outline-emerald-600"
                />
              </div>
            )}

            <div className="pt-3 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setReviewModal({ open: false, appId: "", applicantName: "", action: "APPROVE" })}
                className="px-4 py-2 rounded-xl border border-sand-300 text-xs font-semibold text-ink-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReviewSubmit}
                className={`px-5 py-2 rounded-xl text-white text-xs font-semibold shadow-xs ${
                  reviewModal.action === "APPROVE"
                    ? "bg-emerald-700 hover:bg-emerald-800"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                Confirm {reviewModal.action}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="border-t border-sand-200 bg-white py-6 text-center text-xs text-ink-500">
        Grovyn Creator Network • Operations Admin Console
      </footer>
    </div>
  );
}
