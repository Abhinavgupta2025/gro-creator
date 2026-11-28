"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { AdminDeleteModal, type DeleteTarget } from "@/components/admin/admin-delete-modal";
import { Search, Users, RefreshCw, AlertTriangle, MapPin, Instagram, Mail, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CreatorDirectoryPage() {
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api.admin.listApplications({ status: "APPROVED", query: search.trim() || undefined })
      .then((data) => setCreators(data.applications || []))
      .catch((err) => {
        if (err?.status === 401) setAuthError(true);
        setCreators([]);
      })
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => { load(); }, []);

  if (authError) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center rounded-2xl border border-slate-800 bg-[#131620] p-8">
        <AlertTriangle className="size-10 text-amber-400 mb-3" />
        <h2 className="text-lg font-bold text-white mb-1">Admin Access Required</h2>
        <p className="text-slate-400 text-sm">Please sign in with administrator credentials.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#131620] p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Users className="size-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-white">Creator Directory</h1>
          </div>
          <p className="text-sm text-slate-400">Verified and approved creators active across Chhattisgarh</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-all shadow-sm"
        >
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh Directory
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          placeholder="Search by creator name, niche, or handle…"
          className="w-full rounded-xl border border-slate-800 bg-[#131620] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none shadow-sm"
        />
      </div>

      {/* Creators Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-800 bg-[#131620] p-5 h-36 animate-pulse" />
          ))
        ) : creators.length > 0 ? (
          creators.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-800 bg-[#131620] p-5 hover:border-slate-700 transition-all shadow-lg flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-sm font-bold text-white shadow-md shadow-indigo-600/20">
                  {(c.fullName || "C").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-white text-sm truncate">{c.fullName || "Creator"}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5 truncate">
                    <Mail className="size-3 text-slate-500" />
                    <span>{c.user?.email || c.emailSnapshot || "No email"}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="size-3.5 text-slate-500" />
                  <span>{c.city || "Chhattisgarh"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-400">
                    {c.primaryCategory || "Creator"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        kind: "creator",
                        id: c.id,
                        name: c.fullName || "Creator",
                        email: c.user?.email || c.emailSnapshot || "",
                      })
                    }
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
                    title="Delete creator"
                    aria-label="Delete creator"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center rounded-2xl border border-slate-800 bg-[#131620]">
            <Users className="size-12 text-slate-700 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white">No Approved Creators Found</h3>
            <p className="text-xs text-slate-500 mt-1">Review pending applications under the Applications tab to approve creators.</p>
          </div>
        )}
      </div>

      <AdminDeleteModal
        target={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onSuccess={load}
      />
    </div>
  );
}
