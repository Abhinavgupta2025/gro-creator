"use client";

import * as React from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { api, errorMessage, type CampaignItem, type CreatorSummary } from "@/lib/api";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";

type Tab = "creators" | "campaigns";

export default function BrandPortalPage() {
  const [tab, setTab] = React.useState<Tab>("creators");
  const [profile, setProfile] = React.useState<any>(null);
  const [creators, setCreators] = React.useState<CreatorSummary[]>([]);
  const [campaigns, setCampaigns] = React.useState<CampaignItem[]>([]);
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [showCreate, setShowCreate] = React.useState(false);
  const [creating, setCreating] = React.useState(false);
  const [campaignForm, setCampaignForm] = React.useState({
    title: "",
    category: "Food",
    location: "Raipur, Chhattisgarh",
    objective: "",
    requiredCategory: "Food / Lifestyle",
    budgetRange: "",
    deliverables: "",
    deadline: "",
  });

  const loadData = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [brandProfile, creatorRes, campaignList] = await Promise.all([
        api.brands.getMyProfile().catch(() => null),
        api.creators.list({
          query: query.trim() || undefined,
          category: category || undefined,
          limit: 24,
        }),
        api.campaigns.list().catch(() => []),
      ]);
      setProfile(brandProfile);
      setCreators(creatorRes?.creators ?? []);
      setCampaigns(Array.isArray(campaignList) ? campaignList : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [query, category]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.campaigns.create({
        ...campaignForm,
        deadline: campaignForm.deadline
          ? new Date(campaignForm.deadline).toISOString()
          : new Date(Date.now() + 14 * 86_400_000).toISOString(),
      });
      setShowCreate(false);
      setCampaignForm({
        title: "",
        category: "Food",
        location: "Raipur, Chhattisgarh",
        objective: "",
        requiredCategory: "Food / Lifestyle",
        budgetRange: "",
        deliverables: "",
        deadline: "",
      });
      await loadData();
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const myCampaigns = profile
    ? campaigns.filter((c) => c.brandId === profile.id)
    : campaigns;

  return (
    <div className="space-y-6">
      <PageHeader
        title={profile?.businessName ? `${profile.businessName}` : "Brand Portal"}
        description={
          profile
            ? `${profile.industry} · ${profile.location}`
            : "Discover vetted creators and manage your brand campaigns."
        }
        actions={
          <div className="flex items-center gap-2">
            {profile?.isVerified && (
              <Badge tone="success">
                <CheckCircle2 className="mr-1 size-3.5" />
                Verified Brand
              </Badge>
            )}
            <Link href="/settings">
              <Button variant="secondary" size="sm">
                Account Settings
              </Button>
            </Link>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="inline-flex rounded-lg border border-border bg-surface p-1">
          <button
            type="button"
            onClick={() => setTab("creators")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === "creators"
                ? "bg-ink-900 text-white"
                : "text-ink-600 hover:text-ink-900"
            }`}
          >
            <Users className="size-4" />
            Discover Creators ({creators.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("campaigns")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === "campaigns"
                ? "bg-ink-900 text-white"
                : "text-ink-600 hover:text-ink-900"
            }`}
          >
            <Briefcase className="size-4" />
            My Campaigns ({myCampaigns.length})
          </button>
        </div>

        {tab === "campaigns" && (
          <Button size="sm" onClick={() => setShowCreate((v) => !v)}>
            <Plus className="mr-1.5 size-4" />
            {showCreate ? "Cancel" : "New Campaign"}
          </Button>
        )}
      </div>

      {error && (
        <Card>
          <ErrorState message={error} onRetry={() => void loadData()} />
        </Card>
      )}

      {tab === "creators" && (
        <div className="space-y-4">
          {/* Search & filter */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search creators by name, niche, or city..."
                className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-ink-900 focus:outline-none"
              />
            </div>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Filter category (e.g. Food, Tech)"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:border-ink-900 focus:outline-none sm:w-64"
            />
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Card key={i}>
                  <CardContent className="space-y-3 p-5">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-14 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : creators.length === 0 ? (
            <Card>
              <EmptyState
                icon={Users}
                title="No creators found"
                description="Try clearing your search or category filter."
              />
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {creators.map((creator) => (
                <Card key={creator.id} className="flex flex-col justify-between">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base">{creator.displayName || creator.fullName}</CardTitle>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
                          <MapPin className="size-3.5" />
                          {creator.city}, {creator.district}
                        </p>
                      </div>
                      {creator.isVerified && (
                        <Badge tone="success">Verified</Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-0">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="neutral">{creator.primaryCategory}</Badge>
                      {creator.experienceLevel && (
                        <Badge tone="neutral">{creator.experienceLevel}</Badge>
                      )}
                    </div>
                    {creator.bio && (
                      <p className="line-clamp-3 text-sm text-ink-600">{creator.bio}</p>
                    )}
                    {creator.socialLinks?.instagram && (
                      <p className="text-xs font-medium text-ink-500">
                        Instagram: @{String(creator.socialLinks.instagram).replace(/^@/, "")}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "campaigns" && (
        <div className="space-y-4">
          {showCreate && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="size-4" /> Create a Campaign
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateCampaign} className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-ink-700">Campaign Title</label>
                    <input
                      required
                      value={campaignForm.title}
                      onChange={(e) => setCampaignForm((f) => ({ ...f, title: e.target.value }))}
                      placeholder="e.g. Raipur Summer Food Trail 2026"
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-700">Category</label>
                    <input
                      required
                      value={campaignForm.category}
                      onChange={(e) => setCampaignForm((f) => ({ ...f, category: e.target.value }))}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-700">Location</label>
                    <input
                      required
                      value={campaignForm.location}
                      onChange={(e) => setCampaignForm((f) => ({ ...f, location: e.target.value }))}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-700">Budget Range</label>
                    <input
                      value={campaignForm.budgetRange}
                      onChange={(e) => setCampaignForm((f) => ({ ...f, budgetRange: e.target.value }))}
                      placeholder="e.g. ₹10,000 - ₹25,000"
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-700">Deadline</label>
                    <input
                      type="date"
                      value={campaignForm.deadline}
                      onChange={(e) => setCampaignForm((f) => ({ ...f, deadline: e.target.value }))}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-ink-700">Objective</label>
                    <textarea
                      required
                      rows={2}
                      value={campaignForm.objective}
                      onChange={(e) => setCampaignForm((f) => ({ ...f, objective: e.target.value }))}
                      placeholder="What do you want creators to achieve?"
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-ink-700">Deliverables</label>
                    <input
                      required
                      value={campaignForm.deliverables}
                      onChange={(e) => setCampaignForm((f) => ({ ...f, deliverables: e.target.value }))}
                      placeholder="e.g. 2 Instagram Reels + 3 Stories"
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <Button type="submit" disabled={creating}>
                      {creating ? "Publishing..." : "Publish Campaign"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {myCampaigns.length === 0 ? (
            <Card>
              <EmptyState
                icon={Briefcase}
                title="No campaigns yet"
                description="Create your first campaign to start receiving creator pitches."
              />
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {myCampaigns.map((camp) => (
                <Card key={camp.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{camp.title}</CardTitle>
                      <Badge tone="success">{camp.status}</Badge>
                    </div>
                    <p className="text-xs text-ink-500">
                      {camp.category} · {camp.location}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-ink-600">
                    <p>{camp.objective}</p>
                    <p className="text-xs text-ink-500">
                      <strong>Deliverables:</strong> {camp.deliverables}
                    </p>
                    {camp.budgetRange && (
                      <p className="text-xs text-ink-500">
                        <strong>Budget:</strong> {camp.budgetRange}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
