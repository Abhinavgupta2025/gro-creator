"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowRight, CheckCircle2, User, MapPin, Tag, ExternalLink } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

interface Category {
  id: string | number;
  name?: string;
  label?: string;
  slug: string;
}

interface Location {
  id: string | number;
  name: string;
  kind?: string;
  type?: string;
  parentId: string | number | null;
  children?: Location[];
}

export default function DashboardSetupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F2ECE1] flex items-center justify-center"><Loader2 className="animate-spin text-[#FF4B1F]" /></div>}>
      <SetupForm />
    </Suspense>
  );
}

function SetupForm() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  const [form, setForm] = useState({
    displayName: "",
    bio: "",
    primaryCategory: "",
    secondaryNiches: [] as string[],
    city: "",
    district: "",
    instagramHandle: "",
    youtubeUrl: "",
    portfolioUrl: "",
  });

  useEffect(() => {
    // Load categories and current profile in parallel
    Promise.all([
      fetch(`${API_BASE}/api/v1/categories`).then(r => r.json()),
      fetch(`${API_BASE}/api/v1/locations`).then(r => r.json()),
      fetch(`${API_BASE}/api/v1/me/profile`, { credentials: "include" }).then(r => r.json()),
    ]).then(([catRes, locRes, profileRes]) => {
      if (catRes.data) setCategories(catRes.data);
      if (locRes.data) setLocations(locRes.data);
      if (profileRes.data) {
        const p = profileRes.data;
        const social = p.socialLinks ?? {};
        setForm(prev => ({
          ...prev,
          displayName: p.displayName ?? "",
          bio: p.bio ?? "",
          primaryCategory: p.primaryCategory?.slug ?? "",
          secondaryNiches: p.secondaryNiches?.map((n: any) => n.slug) ?? [],
          city: p.city ?? "",
          district: p.district ?? "",
          instagramHandle: social.instagram ?? "",
          youtubeUrl: social.youtube ?? "",
          portfolioUrl: social.portfolio ?? "",
        }));
      }
      setLoading(false);
    }).catch(() => {
      // If 401, redirect to login
      router.push("/login");
    });
  }, [router]);

  const toggleNiche = (slug: string) => {
    setForm(prev => ({
      ...prev,
      secondaryNiches: prev.secondaryNiches.includes(slug)
        ? prev.secondaryNiches.filter(s => s !== slug)
        : [...prev.secondaryNiches, slug].slice(0, 3),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});

    const payload: any = {
      displayName: form.displayName || undefined,
      bio: form.bio || undefined,
      primaryCategory: form.primaryCategory || undefined,
      secondaryNiches: form.secondaryNiches.length > 0 ? form.secondaryNiches : undefined,
      city: form.city || undefined,
      district: form.district || undefined,
      socialLinks: {
        instagram: form.instagramHandle || undefined,
        youtube: form.youtubeUrl || undefined,
        portfolio: form.portfolioUrl || undefined,
      },
    };

    try {
      const res = await fetch(`${API_BASE}/api/v1/me/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.error?.fields) {
          const errs: Record<string, string> = {};
          for (const f of json.error.fields) errs[f.path] = f.message;
          setFieldErrors(errs);
        } else {
          setError(json.error?.message ?? "Failed to save profile.");
        }
        setSaving(false);
        return;
      }
      setSaved(true);
      setTimeout(() => router.push("/account/application"), 1500);
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F2ECE1] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#FF4B1F]" />
      </div>
    );
  }

  if (saved) {
    return (
      <div className="min-h-screen bg-[#F2ECE1] flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 rounded-full bg-green-100 border-2 border-green-600 flex items-center justify-center">
          <CheckCircle2 size={32} className="text-green-600" />
        </div>
        <p className="font-black text-xl text-[#141413]">Profile saved!</p>
        <p className="text-[#767167]">Redirecting to your application…</p>
      </div>
    );
  }

  // Get district list (children of Chhattisgarh state, or flat list by kind/type)
  const cgState = locations.find(l => l.name === "Chhattisgarh" || l.kind === "STATE" || l.type === "STATE");
  const districts = cgState?.children ?? locations.filter(l => l.kind === "DISTRICT" || l.type === "DISTRICT");

  return (
    <div className="min-h-screen bg-[#F2ECE1]">
      {/* Header */}
      <header className="border-b-2 border-[#141413] bg-[#F2ECE1] sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="font-black text-xl text-[#141413] tracking-tight">
            grovyn<span className="text-[#FF4B1F]">.</span>
          </Link>
          <Link
            href="/account/application"
            className="text-sm text-[#767167] hover:text-[#141413] transition-colors flex items-center gap-1"
          >
            Skip for now <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12">
        {/* Title */}
        <div className="mb-10">
          <h1 className="font-black text-3xl text-[#141413] mb-2">Set up your creator profile</h1>
          <p className="text-[#767167]">
            Help brands and the Grovyn team understand who you are. You can update this anytime.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Info */}
          <section className="bg-white border-2 border-[#141413] rounded-2xl p-6 shadow-[4px_4px_0px_#141413]">
            <h2 className="font-black text-lg text-[#141413] mb-4 flex items-center gap-2">
              <User size={18} /> About you
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#141413] mb-1">Display name</label>
                <input
                  type="text"
                  value={form.displayName}
                  onChange={e => setForm(p => ({ ...p, displayName: e.target.value }))}
                  placeholder="How you want to appear on Grovyn"
                  className="w-full border-2 border-[#141413] rounded-lg px-3 py-2 text-[#141413] bg-[#F2ECE1] focus:outline-none focus:ring-2 focus:ring-[#FF4B1F] font-medium"
                />
                {fieldErrors.displayName && <p className="text-red-600 text-xs mt-1">{fieldErrors.displayName}</p>}
              </div>
              <div>
                <label className="block text-sm font-bold text-[#141413] mb-1">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                  placeholder="A short intro — what you create, who you create for"
                  rows={4}
                  maxLength={500}
                  className="w-full border-2 border-[#141413] rounded-lg px-3 py-2 text-[#141413] bg-[#F2ECE1] focus:outline-none focus:ring-2 focus:ring-[#FF4B1F] font-medium resize-none"
                />
                <p className="text-xs text-[#767167] text-right mt-1">{form.bio.length}/500</p>
                {fieldErrors.bio && <p className="text-red-600 text-xs">{fieldErrors.bio}</p>}
              </div>
            </div>
          </section>

          {/* Category */}
          <section className="bg-white border-2 border-[#141413] rounded-2xl p-6 shadow-[4px_4px_0px_#141413]">
            <h2 className="font-black text-lg text-[#141413] mb-4 flex items-center gap-2">
              <Tag size={18} /> Content category
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#141413] mb-1">Primary category</label>
                <select
                  value={form.primaryCategory}
                  onChange={e => setForm(p => ({ ...p, primaryCategory: e.target.value }))}
                  className="w-full border-2 border-[#141413] rounded-lg px-3 py-2 text-[#141413] bg-[#F2ECE1] focus:outline-none focus:ring-2 focus:ring-[#FF4B1F] font-medium"
                >
                  <option value="">Select your main niche…</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.slug}>{c.label ?? c.name ?? c.slug}</option>
                  ))}
                </select>
                {fieldErrors.primaryCategory && <p className="text-red-600 text-xs mt-1">{fieldErrors.primaryCategory}</p>}
              </div>
              {categories.length > 0 && (
                <div>
                  <label className="block text-sm font-bold text-[#141413] mb-2">Secondary niches <span className="font-normal text-[#767167]">(up to 3)</span></label>
                  <div className="flex flex-wrap gap-2">
                    {categories
                      .filter(c => c.slug !== form.primaryCategory)
                      .map(c => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleNiche(c.slug)}
                          className={`px-3 py-1 rounded-full text-sm font-bold border-2 transition-all ${
                            form.secondaryNiches.includes(c.slug)
                              ? "bg-[#FF4B1F] border-[#FF4B1F] text-white"
                              : "bg-transparent border-[#141413] text-[#141413] hover:bg-[#141413] hover:text-[#F2ECE1]"
                          }`}
                        >
                          {c.label ?? c.name ?? c.slug}
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Location */}
          <section className="bg-white border-2 border-[#141413] rounded-2xl p-6 shadow-[4px_4px_0px_#141413]">
            <h2 className="font-black text-lg text-[#141413] mb-4 flex items-center gap-2">
              <MapPin size={18} /> Your location
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-[#141413] mb-1">District</label>
                <select
                  value={form.district}
                  onChange={e => setForm(p => ({ ...p, district: e.target.value }))}
                  className="w-full border-2 border-[#141413] rounded-lg px-3 py-2 text-[#141413] bg-[#F2ECE1] focus:outline-none focus:ring-2 focus:ring-[#FF4B1F] font-medium"
                >
                  <option value="">Select district…</option>
                  {districts.map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-[#141413] mb-1">City / Town</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                  placeholder="e.g. Raipur"
                  className="w-full border-2 border-[#141413] rounded-lg px-3 py-2 text-[#141413] bg-[#F2ECE1] focus:outline-none focus:ring-2 focus:ring-[#FF4B1F] font-medium"
                />
              </div>
            </div>
          </section>

          {/* Social Links */}
          <section className="bg-white border-2 border-[#141413] rounded-2xl p-6 shadow-[4px_4px_0px_#141413]">
            <h2 className="font-black text-lg text-[#141413] mb-4 flex items-center gap-2">
              <ExternalLink size={18} /> Social links
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#141413] mb-1">Instagram handle</label>
                <div className="flex items-center border-2 border-[#141413] rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#FF4B1F]">
                  <span className="px-3 py-2 bg-[#F2ECE1] border-r-2 border-[#141413] text-[#767167] font-bold text-sm">@</span>
                  <input
                    type="text"
                    value={form.instagramHandle}
                    onChange={e => setForm(p => ({ ...p, instagramHandle: e.target.value.replace(/^@/, "") }))}
                    placeholder="yourhandle"
                    className="flex-1 px-3 py-2 text-[#141413] bg-white focus:outline-none font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-[#141413] mb-1">YouTube channel URL</label>
                <input
                  type="url"
                  value={form.youtubeUrl}
                  onChange={e => setForm(p => ({ ...p, youtubeUrl: e.target.value }))}
                  placeholder="https://youtube.com/@channel"
                  className="w-full border-2 border-[#141413] rounded-lg px-3 py-2 text-[#141413] bg-[#F2ECE1] focus:outline-none focus:ring-2 focus:ring-[#FF4B1F] font-medium"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#141413] mb-1">Portfolio URL</label>
                <input
                  type="url"
                  value={form.portfolioUrl}
                  onChange={e => setForm(p => ({ ...p, portfolioUrl: e.target.value }))}
                  placeholder="https://yourportfolio.com"
                  className="w-full border-2 border-[#141413] rounded-lg px-3 py-2 text-[#141413] bg-[#F2ECE1] focus:outline-none focus:ring-2 focus:ring-[#FF4B1F] font-medium"
                />
              </div>
            </div>
          </section>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border-2 border-red-600 rounded-xl px-4 py-3 text-red-700 font-medium text-sm">
              {error}
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-[#FF4B1F] text-white font-black py-3 px-6 rounded-xl border-2 border-[#141413] shadow-[4px_4px_0px_#141413] hover:translate-y-[-2px] hover:shadow-[4px_6px_0px_#141413] active:translate-y-0 active:shadow-[4px_4px_0px_#141413] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {saving ? <><Loader2 size={18} className="animate-spin" /> Saving…</> : <>Save profile <ArrowRight size={18} /></>}
            </button>
            <Link
              href="/account/application"
              className="px-6 py-3 rounded-xl border-2 border-[#141413] font-bold text-[#141413] hover:bg-[#141413] hover:text-[#F2ECE1] transition-all"
            >
              Skip
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}
