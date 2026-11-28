"use client";
export const dynamic = "force-dynamic";

import { Settings, Shield, Bell, Database, Lock, Sliders, ExternalLink } from "lucide-react";
import Link from "next/link";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#131620] p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex size-7 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Settings className="size-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-white">Admin Platform Settings</h1>
          </div>
          <p className="text-sm text-slate-400">Configure administrative access, notifications, and security controls</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            icon: Shield,
            title: "Security & Role Governance",
            description: "Super Admin privileges, session timeouts, and two-factor administrator authentication policies.",
            status: "Managed via Environment",
            statusColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
          },
          {
            icon: Sliders,
            title: "Registration Capacity & Throttling",
            description: "Instant kill-switch to pause incoming creator applications and configure waiting batch depths.",
            status: "Active Control",
            statusColor: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
            href: "/admin/queue",
          },
          {
            icon: Bell,
            title: "System Alerts & Webhooks",
            description: "Dispatch notifications to operational channels when new high-profile brand inquiries are submitted.",
            status: "Standard Setup",
            statusColor: "text-slate-400 bg-slate-800 border-slate-700",
          },
          {
            icon: Database,
            title: "Data Retention & Compliance",
            description: "Meta API privacy compliance, GDPR erasure protocols, and audit ledger log retention rules.",
            status: "Compliant",
            statusColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
          },
        ].map(({ icon: Icon, title, description, status, statusColor, href }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-800 bg-[#131620] p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700/80 transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <Icon className="size-5" />
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${statusColor}`}>
                  {status}
                </span>
              </div>
              <h3 className="font-bold text-white text-base">{title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
            </div>

            {href && (
              <div className="border-t border-slate-800/80 pt-3">
                <Link
                  href={href}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Configure Settings <ExternalLink className="size-3" />
                </Link>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
