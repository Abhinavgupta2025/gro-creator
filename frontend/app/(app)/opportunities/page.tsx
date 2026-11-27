"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { api, type CampaignItem } from "@/lib/api";
import {
  Briefcase,
  MapPin,
  Calendar,
  CheckCircle2,
  Send,
  ExternalLink,
  Search,
} from "lucide-react";

export default function OpportunitiesPage() {
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [myApplications, setMyApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyModal, setApplyModal] = useState<{ open: boolean; campaign: CampaignItem | null }>({
    open: false,
    campaign: null,
  });
  const [pitch, setPitch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.campaigns.list().catch(() => []),
      api.campaigns.getMyApplications().catch(() => []),
    ]).then(([campList, appList]) => {
      setCampaigns(campList);
      setMyApplications(appList);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApply = async () => {
    if (!applyModal.campaign) return;
    setSubmitting(true);
    try {
      await api.campaigns.apply(applyModal.campaign.id, pitch);
      setSuccessMsg("Application submitted successfully! The brand will review your profile.");
      setApplyModal({ open: false, campaign: null });
      setPitch("");
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  const isApplied = (campaignId: string) => {
    return myApplications.some((a) => a.campaignId === campaignId);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Discover Opportunities"
        description="Browse active brand campaigns in Chhattisgarh and pitch your creative collaboration."
      />

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="h-60 rounded-3xl bg-sand-100 animate-pulse border border-sand-200" />
          ))}
        </div>
      ) : campaigns.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {campaigns.map((camp) => {
            const applied = isApplied(camp.id);
            return (
              <div
                key={camp.id}
                className="bg-white rounded-3xl border border-sand-200 p-6 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {camp.brand?.businessLogo ? (
                        <img src={camp.brand.businessLogo} className="size-11 rounded-xl object-cover" />
                      ) : (
                        <div className="size-11 rounded-xl bg-sand-100 flex items-center justify-center font-bold text-ink-700">
                          {camp.brand?.businessName?.slice(0, 2).toUpperCase() || "BR"}
                        </div>
                      )}
                      <div>
                        <span className="text-xs font-bold text-ink-950 block">{camp.brand?.businessName}</span>
                        <span className="text-[11px] text-ink-500 flex items-center gap-1">
                          <MapPin className="size-3 text-emerald-700" /> {camp.location}
                        </span>
                      </div>
                    </div>

                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {camp.compensationType}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-ink-950">{camp.title}</h3>
                    <p className="text-xs text-ink-600 mt-1 leading-relaxed line-clamp-3">
                      {camp.objective}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-sand-50 border border-sand-200 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-ink-500">Deliverables:</span>
                      <span className="font-semibold text-ink-900">{camp.deliverables}</span>
                    </div>
                    {camp.budgetRange && (
                      <div className="flex justify-between">
                        <span className="text-ink-500">Budget Range:</span>
                        <span className="font-semibold text-emerald-800">{camp.budgetRange}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-ink-500">Deadline:</span>
                      <span className="text-ink-700">{new Date(camp.deadline).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-ink-500 font-medium">Category: {camp.category}</span>
                  {applied ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                      <CheckCircle2 className="size-3.5" /> Applied
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setApplyModal({ open: true, campaign: camp })}
                      className="px-5 py-2 rounded-xl bg-ink-900 hover:bg-ink-800 text-white font-semibold text-xs transition-colors cursor-pointer"
                    >
                      Apply Now
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-3xl border border-sand-200">
          <Briefcase className="size-10 text-ink-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-ink-900">No active campaigns right now</h3>
          <p className="text-xs text-ink-500 mt-1 max-w-sm mx-auto">
            New brand opportunities are reviewed and posted daily. Check back soon!
          </p>
        </div>
      )}

      {/* Application Pitch Modal */}
      {applyModal.open && applyModal.campaign && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-sand-200 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-ink-950">
              Apply to: {applyModal.campaign.title}
            </h3>
            <p className="text-xs text-ink-600">
              Brand: {applyModal.campaign.brand?.businessName} • Deliverables: {applyModal.campaign.deliverables}
            </p>

            <div>
              <label className="block text-xs font-semibold text-ink-700 mb-1">
                Your Pitch / Note to the Brand (Optional)
              </label>
              <textarea
                rows={4}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Mention why your content style fits this campaign, your past relevant experience, and estimated timeline…"
                className="w-full px-3 py-2 rounded-xl border border-sand-300 text-xs focus:outline-emerald-600"
              />
            </div>

            <div className="pt-2 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setApplyModal({ open: false, campaign: null })}
                className="px-4 py-2 rounded-xl border border-sand-300 text-xs font-semibold text-ink-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApply}
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer shadow-xs disabled:opacity-50"
              >
                {submitting ? "Submitting…" : "Confirm Application"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
