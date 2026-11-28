"use client";
export const dynamic = "force-dynamic";

import { Activity, Shield, RefreshCw, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { http } from "@/lib/api";
import { cn } from "@/lib/utils";

interface AuditLog {
  id: string;
  action: string;
  actorId?: string;
  targetId?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  actor?: { name: string; email: string };
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);

  const load = () => {
    setLoading(true);
    http.get<any>("/api/v1/admin/audit-logs")
      .then((data) => {
        const items = Array.isArray(data) ? data : data?.items ?? data?.logs ?? [];
        setLogs(items);
      })
      .catch((err) => {
        if (err?.status === 401 || err?.code === "UNAUTHENTICATED") setAuthError(true);
        setLogs([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const actionBadge = (action: string) => {
    if (action.includes("APPROVE") || action.includes("ADMIT"))
      return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">{action}</span>;
    if (action.includes("REJECT") || action.includes("SUSPEND"))
      return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono">{action}</span>;
    if (action.includes("PAUSE") || action.includes("RESUME"))
      return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">{action}</span>;
    return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">{action}</span>;
  };

  if (authError) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center rounded-2xl border border-slate-800 bg-[#131620] p-8">
        <AlertTriangle className="size-10 text-amber-400 mb-3" />
        <h2 className="text-lg font-bold text-white mb-1">Admin Access Required</h2>
        <p className="text-slate-400 text-sm">Please sign in as an administrator to inspect audit logs.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#131620] p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex size-7 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Activity className="size-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-white">Immutable Audit Ledger</h1>
          </div>
          <p className="text-sm text-slate-400">Every moderation verdict, role change, and capacity adjustment is recorded here</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-all shadow-sm"
        >
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh Ledger
        </button>
      </div>

      {/* Audit Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#131620] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800/80 bg-[#161926] text-slate-400 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-5 py-3.5">Action Executed</th>
                <th className="px-5 py-3.5">Operator Identity</th>
                <th className="px-5 py-3.5">Target Resource</th>
                <th className="px-5 py-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={4} className="px-5 py-4">
                      <div className="h-5 rounded-lg bg-slate-800/40 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4">{actionBadge(log.action)}</td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-white">{log.actor?.name || "System Process"}</div>
                      <div className="text-[11px] text-slate-400">{log.actor?.email || log.actorId?.slice(0, 12) || "system"}</div>
                    </td>
                    <td className="px-5 py-4 font-mono text-slate-400">{log.targetId?.slice(0, 14) || "—"}</td>
                    <td className="px-5 py-4 text-slate-400">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : "Just now"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-5 py-20 text-center">
                    <Activity className="size-10 text-slate-700 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-medium text-slate-400">Ledger Ready & Active</p>
                    <p className="text-xs text-slate-600 mt-1">Actions taken across moderation, queue pause, or approvals will log automatically.</p>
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
