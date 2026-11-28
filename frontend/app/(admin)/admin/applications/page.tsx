"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState, useCallback, useTransition } from "react";
import { api } from "@/lib/api";
import { Search, RefreshCw, CheckCircle2, Clock, XCircle, AlertTriangle, UserCheck, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_TABS = ["ALL", "SUBMITTED", "UNDER_REVIEW", "INFO_REQUESTED", "APPROVED", "REJECTED"];

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [authError, setAuthError] = useState(false);
  const [isPending, startTransition] = useTransition();

  const loadData = useCallback(() => {
    setLoading(true);
    api.admin
      .listApplications({
        status: selectedStatus !== "ALL" ? selectedStatus : undefined,
        query: searchQuery.trim() || undefined,
      })
      .then((data) => setApplications(data.applications || []))
      .catch((err) => {
        if (err?.status === 401 || err?.code === "UNAUTHENTICATED") setAuthError(true);
        setApplications([]);
      })
      .finally(() => setLoading(false));
  }, [selectedStatus, searchQuery]);

  useEffect(() => { loadData(); }, [loadData]);

  if (authError) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center rounded-2xl border border-slate-800 bg-[#131620] p-8">
        <div className="size-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
          <AlertTriangle className="size-7" />
        </div>
        <h2 className="text-lg font-bold text-white mb-1">Admin Session Required</h2>
        <p className="text-slate-400 text-sm max-w-sm">You must be logged in as an administrator to inspect creator applications.</p>
      </div>
    );
  }

  const statusBadge = (s: string) => {
    if (s === "APPROVED")
      return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"><CheckCircle2 className="size-3" /> Approved</span>;
    if (s === "REJECTED")
      return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20"><XCircle className="size-3" /> Rejected</span>;
    if (s === "UNDER_REVIEW")
      return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20"><Clock className="size-3" /> Under Review</span>;
    return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20"><Clock className="size-3" /> Submitted</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#131620] p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex size-7 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <UserCheck className="size-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-white">Creator Applications</h1>
          </div>
          <p className="text-sm text-slate-400">Manage creator admission queue, review portfolios, and grant dashboard access</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => startTransition(loadData)}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-all shadow-sm"
          >
            <RefreshCw className={cn("size-3.5", isPending && "animate-spin")} /> Refresh Data
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadData()}
            placeholder="Search applicant name, email, or reference…"
            className="w-full rounded-xl border border-slate-800 bg-[#131620] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none shadow-sm"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap rounded-xl border border-slate-800 bg-[#131620] p-1.5">
          {STATUS_TABS.map((s) => (
            <button
              key={s}
              onClick={() => setSelectedStatus(s)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150",
                selectedStatus === s
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              )}
            >
              {s.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-2xl border border-slate-800 bg-[#131620] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800/80 bg-[#161926] text-slate-400 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Applicant Details</th>
                <th className="px-5 py-3.5">Reference ID</th>
                <th className="px-5 py-3.5">Niche / Category</th>
                <th className="px-5 py-3.5">City / State</th>
                <th className="px-5 py-3.5">Moderation Status</th>
                <th className="px-5 py-3.5">Submission Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-5 py-4">
                      <div className="h-5 rounded-lg bg-slate-800/40 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : applications.length > 0 ? (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-white text-sm">{app.fullName || "Creator"}</div>
                      <div className="text-slate-400 text-xs mt-0.5">{app.user?.email || app.emailSnapshot || "—"}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono text-indigo-300 font-medium bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                        {app.applicationReference || app.reference || "—"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-slate-300 font-medium">{app.primaryCategory || "General"}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-400">{app.city || "Chhattisgarh"}</td>
                    <td className="px-5 py-4">{statusBadge(app.registrationState || app.status)}</td>
                    <td className="px-5 py-4 text-slate-400">
                      {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center text-slate-500">
                    <UserCheck className="size-10 text-slate-600 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-medium">No creator applications found.</p>
                    <p className="text-xs text-slate-600 mt-1">Try switching status filters or clearing search criteria.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
