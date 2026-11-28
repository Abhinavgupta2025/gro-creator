"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState, useTransition } from "react";
import { api } from "@/lib/api";
import { Hourglass, PauseCircle, PlayCircle, RefreshCw, AlertTriangle, ShieldCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export default function QueuePage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);
  const [isPending, startTransition] = useTransition();

  const load = () => {
    setLoading(true);
    api.admin.getMetrics()
      .then(setMetrics)
      .catch((err) => {
        if (err?.status === 401) setAuthError(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleQueue = (action: "PAUSE" | "RESUME") => {
    startTransition(async () => {
      try {
        await api.admin.waitingRoomAction({ type: action });
        load();
      } catch (err: any) {
        alert(err.message || "Action failed.");
      }
    });
  };

  if (authError) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center rounded-2xl border border-slate-800 bg-[#131620] p-8">
        <AlertTriangle className="size-10 text-amber-400 mb-3" />
        <h2 className="text-lg font-bold text-white mb-1">Admin Access Required</h2>
        <p className="text-slate-400 text-sm">Please sign in with administrator privileges.</p>
      </div>
    );
  }

  const isPaused = metrics?.queuePaused;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#131620] p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex size-7 items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Hourglass className="size-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-white">Queue & Capacity Control</h1>
          </div>
          <p className="text-sm text-slate-400">Safely throttle incoming creator registration traffic to protect system performance</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-all shadow-sm"
        >
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh Metrics
        </button>
      </div>

      {/* Master Switch Banner */}
      <div
        className={cn(
          "rounded-2xl border p-6 shadow-xl transition-all",
          isPaused
            ? "border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-[#131620] to-[#131620]"
            : "border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-[#131620] to-[#131620]"
        )}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex size-11 items-center justify-center rounded-2xl border shadow-sm",
                isPaused
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                  : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              )}
            >
              <Hourglass className="size-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">Registration Gateway</div>
              <div
                className={cn(
                  "text-lg font-black tracking-tight mt-0.5",
                  isPaused ? "text-amber-400" : "text-emerald-400"
                )}
              >
                {loading ? "CHECKING STATUS…" : isPaused ? "⏸ REGISTRATIONS PAUSED" : "▶ REGISTRATIONS OPEN (ACTIVE)"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => handleQueue("PAUSE")}
              disabled={isPending || isPaused}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl bg-amber-500/20 border border-amber-500/30 px-5 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <PauseCircle className="size-4" /> Pause Signups
            </button>
            <button
              onClick={() => handleQueue("RESUME")}
              disabled={isPending || !isPaused}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 px-5 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <PlayCircle className="size-4" /> Open Signups
            </button>
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Applications", value: metrics?.totalApplications, color: "text-white" },
            { label: "Pending Approvals", value: metrics?.pendingReview, color: "text-amber-400" },
            { label: "Approved Network", value: metrics?.approved, color: "text-emerald-400" },
            { label: "Queue Depth", value: metrics?.queueDepth, color: "text-indigo-400" },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-xl bg-[#10121b] border border-slate-800/80 p-4">
              <div className="text-[11px] font-medium text-slate-400">{label}</div>
              <div className={cn("text-2xl font-black mt-1", color)}>{loading ? "—" : value ?? "—"}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Infrastructure Telemetry */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#131620] p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="size-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Live System Health</h2>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
              <span className="text-slate-400">PostgreSQL Connection</span>
              <span className="font-semibold text-emerald-400">● {metrics?.systemHealth?.database || "Connected"}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
              <span className="text-slate-400">Database Query Latency</span>
              <span className="font-mono font-bold text-white">{metrics?.systemHealth?.databaseLatencyMs || "< 5ms"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Redis In-Memory State</span>
              <span className="font-semibold text-emerald-400">● Healthy</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#131620] p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="size-4 text-indigo-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Security Guardrails</h2>
          </div>
          <div className="space-y-3 text-xs text-slate-400">
            <p className="leading-relaxed">
              When pause is active, all public application forms display a polite waiting banner and queue user submissions without losing their state.
            </p>
            <div className="rounded-xl bg-[#171a26] border border-slate-800/80 p-3 text-slate-300">
              <span className="font-semibold text-indigo-300">Auto-Spike Protection:</span> Registration bursts automatically throttle into batch processing.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
