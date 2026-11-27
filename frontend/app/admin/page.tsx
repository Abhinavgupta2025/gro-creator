"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState, useTransition, useCallback } from "react";
import Link from "next/link";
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
  X,
  FileText,
  Mail,
  Instagram,
  MapPin,
  MessageSquare,
  Plus,
  RefreshCw,
} from "lucide-react";
import { api, type AdminMetrics } from "@/lib/api";

export default function AdminPortalPage() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  // Review modal
  const [reviewModal, setReviewModal] = useState<{
    open: boolean;
    appId: string;
    applicantName: string;
    action: "APPROVE" | "REJECT" | "REQUEST_INFO";
  }>({ open: false, appId: "", applicantName: "", action: "APPROVE" });
  const [reviewReason, setReviewReason] = useState("");

  // Detail drawer / modal
  const [detailModal, setDetailModal] = useState<{
    open: boolean;
    app: any | null;
  }>({ open: false, app: null });
  const [newNote, setNewNote] = useState("");
  const [addingNote, setAddingNote] = useState(false);

  const loadData = useCallback(() => {
    setLoading(true);
    setAuthError(false);

    Promise.all([
      api.admin.getMetrics().catch((err) => {
        if (err?.status === 401 || err?.code === "UNAUTHENTICATED") setAuthError(true);
        return null;
      }),
      api.admin
        .listApplications({
          status: selectedStatus !== "ALL" ? selectedStatus : undefined,
          query: searchQuery.trim() || undefined,
        })
        .catch((err) => {
          if (err?.status === 401 || err?.code === "UNAUTHENTICATED") setAuthError(true);
          return { applications: [] };
        }),
      api.admin.getEnquiries().catch((err) => {
        if (err?.status === 401 || err?.code === "UNAUTHENTICATED") setAuthError(true);
        return [];
      }),
    ]).then(([metricsData, appsData, enquiriesData]) => {
      if (metricsData) setMetrics(metricsData);
      if (appsData?.applications) setApplications(appsData.applications);
      if (enquiriesData) setEnquiries(enquiriesData);
      setLoading(false);
    });
  }, [selectedStatus, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadData]);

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
      // If detail modal is open for this app, update it
      if (detailModal.app?.id === reviewModal.appId) {
        setDetailModal({ open: false, app: null });
      }
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to update application.");
    }
  };

  const handleOpenDetail = async (app: any) => {
    try {
      const full = await api.admin.getApplication(app.id);
      setDetailModal({ open: true, app: full || app });
    } catch {
      setDetailModal({ open: true, app });
    }
  };

  const handleAddNote = async () => {
    if (!detailModal.app?.id || !newNote.trim()) return;
    setAddingNote(true);
    try {
      await api.admin.addNote(detailModal.app.id, newNote.trim());
      setNewNote("");
      // Refresh application details
      const updated = await api.admin.getApplication(detailModal.app.id);
      setDetailModal({ open: true, app: updated || detailModal.app });
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to add note.");
    } finally {
      setAddingNote(false);
    }
  };

  const handleEnquiryStatus = async (enquiryId: string, status: string) => {
    try {
      await api.admin.updateEnquiryStatus(enquiryId, status);
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to update enquiry.");
    }
  };

  if (authError) {
    return (
      <div className="min-h-screen bg-sand-50 text-ink-900 flex flex-col justify-center items-center p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-sand-200 shadow-xl text-center space-y-4">
          <div className="size-12 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center mx-auto text-amber-700">
            <ShieldAlert className="size-6" />
          </div>
          <h2 className="text-xl font-bold text-ink-950">Admin Sign In Required</h2>
          <p className="text-xs text-ink-600 leading-relaxed">
            You must be signed in with an administrator account to view and manage applications.
          </p>
          <div className="pt-2">
            <Link
              href="/login?redirect=/admin"
              className="inline-flex items-center justify-center w-full px-5 py-2.5 rounded-xl bg-ink-950 hover:bg-ink-800 text-white font-semibold text-xs shadow-xs"
            >
              Sign In to Admin Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
            <button
              onClick={loadData}
              title="Refresh data"
              className="p-1.5 rounded-lg text-ink-400 hover:text-white hover:bg-ink-900 transition-colors cursor-pointer"
            >
              <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-900/60 text-emerald-300 border border-emerald-700/60 font-semibold">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {metrics?.systemHealth?.systemStatus || "Healthy"}
            </span>
            <Link href="/" className="text-ink-400 hover:text-white">
              Public Site
            </Link>
            <Link href="/account/application" className="text-ink-400 hover:text-white">
              Tracker
            </Link>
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
              <span className="text-xs font-medium text-ink-500">Total Applications</span>
              <div className="text-2xl font-black text-ink-950 mt-1">{metrics?.totalApplications ?? "—"}</div>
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
              <span className="text-xs font-medium text-ink-500">Waiting Queue</span>
              <div className="text-2xl font-black text-indigo-700 mt-1">{metrics?.queueDepth ?? "—"}</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-2xs">
              <span className="text-xs font-medium text-ink-500">Brand Enquiries</span>
              <div className="text-2xl font-black text-ink-950 mt-1">{metrics?.totalBrandEnquiries ?? "—"}</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-2xs">
              <span className="text-xs font-medium text-ink-500">Database Latency</span>
              <div className="text-2xl font-black text-ink-950 mt-1">
                {metrics?.systemHealth?.databaseLatencyMs ?? "< 5ms"}
              </div>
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs cursor-pointer shadow-xs transition-colors"
                >
                  <PlayCircle className="size-4" /> Resume Registrations
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleWaitingRoomAction("PAUSE")}
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs cursor-pointer shadow-xs transition-colors"
                >
                  <PauseCircle className="size-4" /> Pause Registrations
                </button>
              )}

              <button
                type="button"
                onClick={() => handleWaitingRoomAction("RELEASE_BATCH")}
                disabled={isPending || (metrics?.queueDepth || 0) === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ink-900 hover:bg-ink-800 text-white font-semibold text-xs cursor-pointer shadow-xs disabled:opacity-40 transition-colors"
              >
                <RotateCcw className="size-4" /> Release Next Batch (10)
              </button>

              <button
                type="button"
                onClick={() => handleWaitingRoomAction("SHUTDOWN")}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold text-xs cursor-pointer transition-colors"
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
                  : "AUTO-THROTTLING ACTIVE (OPEN)"}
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
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-sand-100 rounded-xl">
              {["ALL", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"].map((st) => (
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

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-ink-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, reference (GRV-A-...), email, or category…"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-sand-300 text-xs text-ink-900 bg-sand-50 focus:bg-white focus:outline-emerald-600"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
              >
                <X className="size-3.5" />
              </button>
            )}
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
                          <div className="size-8 rounded-full bg-sand-200 flex items-center justify-center font-bold text-ink-500 shrink-0">
                            {(app.fullName || "CR").slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold">{app.fullName}</div>
                            <div className="text-[11px] text-ink-500 font-normal">
                              {app.user?.email || app.emailSnapshot}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-emerald-800">{app.primaryCategory}</span>
                        <div className="text-[11px] text-ink-500">{app.city || app.locationLabel}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-ink-600 font-bold">
                        {app.applicationReference || app.reference}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                            app.registrationState === "APPROVED"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : app.registrationState === "UNDER_REVIEW"
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : app.registrationState === "REJECTED"
                              ? "bg-rose-50 text-rose-800 border border-rose-200"
                              : "bg-sand-100 text-ink-700 border border-sand-300"
                          }`}
                        >
                          {app.registrationState}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenDetail(app)}
                          className="px-2.5 py-1 rounded-md border border-sand-300 hover:bg-sand-100 text-ink-700 text-[11px] font-semibold cursor-pointer"
                        >
                          View Details
                        </button>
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
                            className="px-2.5 py-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold cursor-pointer transition-colors"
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
                            className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50 text-[11px] font-semibold cursor-pointer transition-colors"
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
                      {loading ? "Loading applications…" : "No applications found for the selected filter."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Brand Enquiries List ──────────────────────────── */}
        <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-ink-950">Brand Collaboration Enquiries</h2>
              <p className="text-xs text-ink-600 mt-0.5">Inbound partnership inquiries from businesses and brands.</p>
            </div>
            <span className="text-xs text-ink-500 font-bold">{enquiries.length} enquiries</span>
          </div>

          <div className="space-y-3">
            {enquiries.length > 0 ? (
              enquiries.map((enq) => (
                <div key={enq.id} className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-2 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-ink-950 text-sm">{enq.businessName}</span>
                      <span className="font-mono text-[10px] text-ink-400 font-bold px-1.5 py-0.5 rounded bg-sand-200/60">
                        {enq.reference}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={enq.status || "NEW"}
                        onChange={(e) => handleEnquiryStatus(enq.id, e.target.value)}
                        className="text-[11px] font-bold px-2 py-1 rounded-lg border border-sand-300 bg-white text-ink-800 cursor-pointer"
                      >
                        <option value="NEW">NEW</option>
                        <option value="IN_REVIEW">IN_REVIEW</option>
                        <option value="CONTACTED">CONTACTED</option>
                        <option value="CONVERTED">CONVERTED</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                      <span className="text-ink-500 text-[11px]">
                        {new Date(enq.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="text-ink-600 flex flex-wrap gap-4 text-[11px]">
                    <span>
                      <strong>Contact:</strong> {enq.contactPerson} ({enq.email})
                    </span>
                    {enq.phone && (
                      <span>
                        <strong>Phone:</strong> {enq.phone}
                      </span>
                    )}
                    <span>
                      <strong>Budget:</strong> {enq.budgetRange || "Negotiable"}
                    </span>
                  </div>

                  <p className="text-ink-800 pt-1 leading-relaxed bg-white p-3 rounded-lg border border-sand-200 font-mono text-[11px]">
                    {enq.message}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-ink-500 py-4 text-center">
                {loading ? "Loading enquiries…" : "No brand enquiries received yet."}
              </p>
            )}
          </div>
        </div>
      </main>

      {/* ── Application Detail Drawer / Modal ─────────────────── */}
      {detailModal.open && detailModal.app && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-sand-200 shadow-2xl space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  {detailModal.app.reference || detailModal.app.applicationReference}
                </span>
                <h3 className="text-xl font-black text-ink-950 mt-2">{detailModal.app.fullName}</h3>
                <p className="text-xs text-ink-500">
                  Submitted: {new Date(detailModal.app.submittedAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setDetailModal({ open: false, app: null })}
                className="p-1 rounded-lg text-ink-400 hover:text-ink-700 hover:bg-sand-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-sand-50 rounded-xl border border-sand-200">
                <span className="text-ink-500 font-medium">Email Snapshot:</span>
                <div className="font-bold text-ink-950 mt-0.5">
                  {detailModal.app.emailSnapshot || detailModal.app.user?.email || "—"}
                </div>
              </div>
              <div className="p-3 bg-sand-50 rounded-xl border border-sand-200">
                <span className="text-ink-500 font-medium">Category:</span>
                <div className="font-bold text-emerald-800 mt-0.5">{detailModal.app.primaryCategory}</div>
              </div>
              <div className="p-3 bg-sand-50 rounded-xl border border-sand-200">
                <span className="text-ink-500 font-medium">Location:</span>
                <div className="font-bold text-ink-950 mt-0.5">
                  {detailModal.app.locationLabel || detailModal.app.city || "—"}
                </div>
              </div>
              <div className="p-3 bg-sand-50 rounded-xl border border-sand-200">
                <span className="text-ink-500 font-medium">Current Status:</span>
                <div className="font-bold text-ink-950 mt-0.5">{detailModal.app.status || detailModal.app.registrationState}</div>
              </div>
            </div>

            {/* Social & Web Links */}
            {(detailModal.app.instagramHandle || detailModal.app.otherLink) && (
              <div className="space-y-2 text-xs">
                <span className="font-bold text-ink-700">Links & Social:</span>
                <div className="flex flex-wrap gap-2">
                  {detailModal.app.instagramHandle && (
                    <a
                      href={`https://instagram.com/${detailModal.app.instagramHandle.replace("@", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sand-100 hover:bg-sand-200 text-ink-900 font-semibold"
                    >
                      <Instagram className="size-3.5 text-pink-600" />
                      {detailModal.app.instagramHandle}
                      <ExternalLink className="size-3 text-ink-400" />
                    </a>
                  )}
                  {detailModal.app.otherLink && (
                    <a
                      href={detailModal.app.otherLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sand-100 hover:bg-sand-200 text-ink-900 font-semibold"
                    >
                      <ExternalLink className="size-3.5 text-blue-600" />
                      Portfolio / Web
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Introduction / Bio */}
            {detailModal.app.intro && (
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-ink-700">Creator Introduction:</span>
                <div className="p-4 bg-sand-50 rounded-xl border border-sand-200 text-ink-800 leading-relaxed font-mono text-[11px]">
                  {detailModal.app.intro}
                </div>
              </div>
            )}

            {/* Internal Notes */}
            <div className="space-y-3 pt-3 border-t border-sand-200 text-xs">
              <span className="font-bold text-ink-700">Internal Admin Notes:</span>
              {detailModal.app.internalNotes?.length > 0 ? (
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {detailModal.app.internalNotes.map((n: any) => (
                    <div key={n.id} className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200 text-ink-900">
                      <div className="flex justify-between text-[10px] text-ink-500 mb-1">
                        <span>{n.author?.name || "Admin"}</span>
                        <span>{new Date(n.createdAt).toLocaleString()}</span>
                      </div>
                      <p>{n.body || n.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-ink-400 text-[11px] italic">No internal notes yet.</p>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add an internal note about this applicant…"
                  className="flex-1 px-3 py-2 rounded-xl border border-sand-300 text-xs focus:outline-emerald-600"
                />
                <button
                  onClick={handleAddNote}
                  disabled={addingNote || !newNote.trim()}
                  className="px-4 py-2 rounded-xl bg-ink-900 text-white font-semibold text-xs disabled:opacity-50"
                >
                  {addingNote ? "Adding…" : "Add Note"}
                </button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pt-4 border-t border-sand-200 flex flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() =>
                  setReviewModal({
                    open: true,
                    appId: detailModal.app.id,
                    applicantName: detailModal.app.fullName,
                    action: "REQUEST_INFO",
                  })
                }
                className="px-4 py-2 rounded-xl border border-amber-300 text-amber-800 hover:bg-amber-50 font-semibold text-xs cursor-pointer"
              >
                Request Info
              </button>
              <button
                type="button"
                onClick={() =>
                  setReviewModal({
                    open: true,
                    appId: detailModal.app.id,
                    applicantName: detailModal.app.fullName,
                    action: "REJECT",
                  })
                }
                className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold text-xs cursor-pointer"
              >
                Reject Application
              </button>
              <button
                type="button"
                onClick={() =>
                  setReviewModal({
                    open: true,
                    appId: detailModal.app.id,
                    applicantName: detailModal.app.fullName,
                    action: "APPROVE",
                  })
                }
                className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs shadow-xs cursor-pointer"
              >
                Approve & Activate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Review Modal ────────────────────────────────────── */}
      {reviewModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-sand-200 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-ink-950">
              {reviewModal.action === "REQUEST_INFO" ? "Request Additional Info" : `${reviewModal.action} Application`}: {reviewModal.applicantName}
            </h3>

            {reviewModal.action === "APPROVE" ? (
              <p className="text-xs text-ink-600 leading-relaxed">
                Approving this application will activate the creator&apos;s account, grant creator dashboard access, and record this decision in the audit log.
              </p>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-ink-700 mb-1">
                  {reviewModal.action === "REQUEST_INFO" ? "Message for Applicant *" : "Reason / Notes for Rejection *"}
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewReason}
                  onChange={(e) => setReviewReason(e.target.value)}
                  placeholder={
                    reviewModal.action === "REQUEST_INFO"
                      ? "Explain what additional documentation or portfolio link is needed…"
                      : "Explain reason for rejection…"
                  }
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
                    : reviewModal.action === "REQUEST_INFO"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                Confirm {reviewModal.action === "REQUEST_INFO" ? "Request" : reviewModal.action}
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
