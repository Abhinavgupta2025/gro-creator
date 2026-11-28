"use client";

import * as React from "react";
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Instagram,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  api,
  errorMessage,
  http,
  type CampaignItem,
  type CreatorDetail,
  type CreatorSummary,
} from "@/lib/api";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";

type Tab = "creators" | "campaigns";

interface CategoryOption {
  id: number | string;
  slug: string;
  label?: string;
  name?: string;
}

export default function BrandPortalPage() {
  const [tab, setTab] = React.useState<Tab>("creators");
  const [profile, setProfile] = React.useState<any>(null);
  const [creators, setCreators] = React.useState<CreatorSummary[]>([]);
  const [totalCreators, setTotalCreators] = React.useState(0);
  const [campaigns, setCampaigns] = React.useState<CampaignItem[]>([]);
  const [categories, setCategories] = React.useState<CategoryOption[]>([]);

  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [city, setCity] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [selectedCreator, setSelectedCreator] = React.useState<CreatorDetail | null>(null);
  const [loadingCreator, setLoadingCreator] = React.useState(false);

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

  React.useEffect(() => {
    http
      .get<CategoryOption[]>("/api/v1/categories")
      .then((cats) => {
        if (Array.isArray(cats)) setCategories(cats);
      })
      .catch(() => {});
  }, []);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [brandProfile, creatorRes, campaignList] = await Promise.all([
        api.brands.getMyProfile().catch(() => null),
        api.creators.list({
          query: query.trim() || undefined,
          category: category || undefined,
          city: city.trim() || undefined,
          limit: 24,
        }),
        api.campaigns.list().catch(() => []),
      ]);
      setProfile(brandProfile);
      setCreators(creatorRes?.creators ?? []);
      setTotalCreators(creatorRes?.total ?? creatorRes?.creators?.length ?? 0);
      setCampaigns(Array.isArray(campaignList) ? campaignList : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [query, category, city]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreatorProfile = async (creator: CreatorSummary) => {
    setLoadingCreator(true);
    try {
      const detail = await api.creators.getBySlug(creator.slug);
      setSelectedCreator(detail);
    } catch {
      setSelectedCreator({
        ...creator,
        applicationReference: "",
        country: "India",
        preferredLanguage: "Hindi",
        topicsOfExpertise: [],
        contentLanguages: [],
        contentFormats: [],
        registrationState: "APPROVED",
        shareCount: 0,
        createdAt: "",
      });
    } finally {
      setLoadingCreator(false);
    }
  };

  const launchCampaignForCategory = (cat: string) => {
    setSelectedCreator(null);
    setCampaignForm((f) => ({
      ...f,
      category: cat || f.category,
      requiredCategory: cat || f.requiredCategory,
    }));
    setTab("campaigns");
    setShowCreate(true);
  };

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

  const verifiedCreatorsCount = creators.filter((c) => c.isVerified).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={profile?.businessName ? profile.businessName : "Brand Portal"}
        description={
          profile
            ? `${profile.industry} · ${profile.location}`
            : "Discover vetted creators and launch collaboration campaigns."
        }
        actions={
          <div className="flex items-center gap-2">
            {profile?.isVerified && (
              <Badge tone="success">
                <CheckCircle2 className="mr-1 size-3.5" />
                Verified Brand
              </Badge>
            )}
            <Button
              size="sm"
              onClick={() => {
                setTab("campaigns");
                setShowCreate(true);
              }}
            >
              <Plus className="mr-1.5 size-4" />
              New Campaign
            </Button>
          </div>
        }
      />

      {/* Brand KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-ink-500">Creators Available</p>
            <p className="mt-1 text-2xl font-bold text-ink-900">{totalCreators}</p>
            <p className="mt-0.5 text-[11px] text-ink-400">Vetted across Chhattisgarh</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-ink-500">Verified Profiles</p>
            <p className="mt-1 text-2xl font-bold text-ink-900">{verifiedCreatorsCount}</p>
            <p className="mt-0.5 text-[11px] text-ink-400">Matching current filters</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-ink-500">Your Active Campaigns</p>
            <p className="mt-1 text-2xl font-bold text-ink-900">{myCampaigns.length}</p>
            <p className="mt-0.5 text-[11px] text-ink-400">Open for creator pitches</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-ink-500">Account Status</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">
              {profile?.isVerified ? "Verified" : "Active"}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-400">
              {profile?.contactPerson || "Brand Partner"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="inline-flex rounded-lg border border-border bg-surface p-1">
          <button
            type="button"
            onClick={() => setTab("creators")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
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
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              tab === "campaigns"
                ? "bg-ink-900 text-white"
                : "text-ink-600 hover:text-ink-900"
            }`}
          >
            <Briefcase className="size-4" />
            My Campaigns ({myCampaigns.length})
          </button>
        </div>
      </div>

      {error && (
        <Card>
          <ErrorState message={error} onRetry={() => void loadData()} />
        </Card>
      )}

      {tab === "creators" && (
        <div className="space-y-4">
          {/* Landing-style Search & Filter Box */}
          <Card>
            <CardContent className="space-y-3 p-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Looking for creators? Search by name, niche, or bio..."
                    className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-ink-900 focus:outline-none"
                  />
                </div>
                <div className="relative sm:w-56">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City (e.g. Raipur, Korba)"
                    className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-ink-900 focus:outline-none"
                  />
                </div>
                {(query || category || city) && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setQuery("");
                      setCategory("");
                      setCity("");
                    }}
                  >
                    Clear
                  </Button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setCategory("")}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    category === ""
                      ? "bg-ink-900 text-white"
                      : "border border-border bg-surface text-ink-600 hover:bg-ink-100"
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => {
                  const label = cat.label ?? cat.name ?? cat.slug;
                  const active = category.toLowerCase() === label.toLowerCase();
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(active ? "" : label)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-ink-900 text-white"
                          : "border border-border bg-surface text-ink-600 hover:bg-ink-100"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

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
                description="Try clearing your search, city, or category filter."
              />
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {creators.map((creator) => (
                <Card key={creator.id} className="flex flex-col justify-between">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink-900 text-xs font-bold text-white">
                          {(creator.displayName || creator.fullName || "C")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <CardTitle className="text-base">
                            {creator.displayName || creator.fullName}
                          </CardTitle>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
                            <MapPin className="size-3.5" />
                            {creator.city}, {creator.district}
                          </p>
                        </div>
                      </div>
                      {creator.isVerified && <Badge tone="success">Verified</Badge>}
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between space-y-3 pt-0">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone="neutral">{creator.primaryCategory}</Badge>
                        {creator.experienceLevel && (
                          <Badge tone="neutral">{creator.experienceLevel}</Badge>
                        )}
                      </div>
                      {creator.bio ? (
                        <p className="line-clamp-3 text-sm text-ink-600">{creator.bio}</p>
                      ) : (
                        <p className="text-xs italic text-ink-400">
                          Creator in {creator.primaryCategory} based in {creator.city}.
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-3">
                      {creator.socialLinks?.instagram ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-600">
                          <Instagram className="size-3.5" />
                          @{String(creator.socialLinks.instagram).replace(/^@/, "")}
                        </span>
                      ) : (
                        <span className="text-xs text-ink-400">Chhattisgarh</span>
                      )}
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void openCreatorProfile(creator)}
                      >
                        View Profile
                      </Button>
                    </div>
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
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="size-4" /> Create a Campaign
                </CardTitle>
                <Button variant="secondary" size="sm" onClick={() => setShowCreate(false)}>
                  Cancel
                </Button>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateCampaign} className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-ink-700">
                      Campaign Title
                    </label>
                    <input
                      required
                      value={campaignForm.title}
                      onChange={(e) =>
                        setCampaignForm((f) => ({ ...f, title: e.target.value }))
                      }
                      placeholder="e.g. Raipur Summer Food Trail 2026"
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-700">
                      Category
                    </label>
                    <input
                      required
                      value={campaignForm.category}
                      onChange={(e) =>
                        setCampaignForm((f) => ({ ...f, category: e.target.value }))
                      }
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-700">
                      Location
                    </label>
                    <input
                      required
                      value={campaignForm.location}
                      onChange={(e) =>
                        setCampaignForm((f) => ({ ...f, location: e.target.value }))
                      }
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-700">
                      Budget Range
                    </label>
                    <input
                      value={campaignForm.budgetRange}
                      onChange={(e) =>
                        setCampaignForm((f) => ({ ...f, budgetRange: e.target.value }))
                      }
                      placeholder="e.g. ₹10,000 - ₹25,000"
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-700">
                      Deadline
                    </label>
                    <input
                      type="date"
                      value={campaignForm.deadline}
                      onChange={(e) =>
                        setCampaignForm((f) => ({ ...f, deadline: e.target.value }))
                      }
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-ink-700">
                      Objective
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={campaignForm.objective}
                      onChange={(e) =>
                        setCampaignForm((f) => ({ ...f, objective: e.target.value }))
                      }
                      placeholder="What do you want creators to achieve?"
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-ink-700">
                      Deliverables
                    </label>
                    <input
                      required
                      value={campaignForm.deliverables}
                      onChange={(e) =>
                        setCampaignForm((f) => ({ ...f, deliverables: e.target.value }))
                      }
                      placeholder="e.g. 2 Instagram Reels + 3 Stories"
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-2">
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

      {/* Creator Profile Modal */}
      {(selectedCreator || loadingCreator) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-xl">
            {loadingCreator || !selectedCreator ? (
              <div className="space-y-3 py-8">
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-ink-900">
                        {selectedCreator.displayName || selectedCreator.fullName}
                      </h3>
                      {selectedCreator.isVerified && (
                        <Badge tone="success">Verified</Badge>
                      )}
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
                      <MapPin className="size-3.5" />
                      {selectedCreator.city}, {selectedCreator.district},{" "}
                      {selectedCreator.state}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCreator(null)}
                    className="rounded-md p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-900"
                    aria-label="Close"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="neutral">{selectedCreator.primaryCategory}</Badge>
                  {selectedCreator.secondaryNiches?.map((niche) => (
                    <Badge key={niche} tone="neutral">
                      {niche}
                    </Badge>
                  ))}
                </div>

                {(selectedCreator.about || selectedCreator.bio) && (
                  <p className="text-sm leading-relaxed text-ink-700">
                    {selectedCreator.about || selectedCreator.bio}
                  </p>
                )}

                <div className="grid gap-3 rounded-xl border border-border bg-background p-3 text-xs sm:grid-cols-2">
                  <div>
                    <span className="font-semibold text-ink-500">Experience</span>
                    <p className="mt-0.5 text-ink-900">
                      {selectedCreator.experienceLevel || "Creator"}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold text-ink-500">Languages</span>
                    <p className="mt-0.5 text-ink-900">
                      {selectedCreator.contentLanguages?.length
                        ? selectedCreator.contentLanguages.join(", ")
                        : selectedCreator.preferredLanguage || "Hindi"}
                    </p>
                  </div>
                  {selectedCreator.contentFormats?.length > 0 && (
                    <div>
                      <span className="font-semibold text-ink-500">Formats</span>
                      <p className="mt-0.5 text-ink-900">
                        {selectedCreator.contentFormats.join(", ")}
                      </p>
                    </div>
                  )}
                  {selectedCreator.collaborationPreferences?.startingRate && (
                    <div>
                      <span className="font-semibold text-ink-500">Starting Rate</span>
                      <p className="mt-0.5 text-ink-900">
                        {selectedCreator.collaborationPreferences.startingRate}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                  <div className="flex flex-wrap gap-3 text-xs">
                    {selectedCreator.socialLinks?.instagram && (
                      <a
                        href={
                          String(selectedCreator.socialLinks.instagram).startsWith("http")
                            ? selectedCreator.socialLinks.instagram
                            : `https://instagram.com/${String(selectedCreator.socialLinks.instagram).replace(/^@/, "")}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-ink-700 hover:text-ink-900"
                      >
                        <Instagram className="size-3.5" />
                        Instagram <ExternalLink className="size-3" />
                      </a>
                    )}
                    {selectedCreator.socialLinks?.youtube && (
                      <a
                        href={selectedCreator.socialLinks.youtube}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-ink-700 hover:text-ink-900"
                      >
                        YouTube <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>

                  <Button
                    size="sm"
                    onClick={() =>
                      launchCampaignForCategory(selectedCreator.primaryCategory)
                    }
                  >
                    <Briefcase className="mr-1.5 size-3.5" />
                    Create Campaign for {selectedCreator.primaryCategory}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
