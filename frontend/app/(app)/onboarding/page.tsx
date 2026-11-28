"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { api } from "@/lib/api";
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Camera,
  Upload,
  Globe,
  Instagram,
  Youtube,
  Briefcase,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Plus,
  Trash2,
} from "lucide-react";

const STEPS = [
  { id: 1, title: "Basic Identity" },
  { id: 2, title: "Social Presence" },
  { id: 3, title: "Creator Info" },
  { id: 4, title: "Portfolio" },
  { id: 5, title: "Collaboration" },
];

const CATEGORIES = [
  "Photography",
  "Videography",
  "Food",
  "Travel",
  "Film",
  "Fashion",
  "Lifestyle",
  "Music",
  "Art",
  "Comedy",
  "Education",
  "Technology",
  "Fitness",
  "Gaming",
  "Beauty",
  "Business",
  "Culture",
  "Other",
];

const CHHATTISGARH_DISTRICTS = [
  "Raipur",
  "Bilaspur",
  "Durg",
  "Bhilai",
  "Bastar / Jagdalpur",
  "Korba",
  "Rajnandgaon",
  "Raigarh",
  "Surguja / Ambikapur",
  "Dhamtari",
  "Mahasamund",
  "Janjgir-Champa",
  "Kanker",
  "Other",
];

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get("token");

  const [currentStep, setCurrentStep] = useState(1);
  const [checkingCapacity, setCheckingCapacity] = useState(true);
  const [isAdmitted, setIsAdmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [appRef, setAppRef] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Identity
    fullName: "",
    displayName: "",
    profilePhoto: "",
    city: "Raipur",
    district: "Raipur",
    state: "Chhattisgarh",
    country: "India",
    preferredLanguage: "Hindi",
    primaryCategory: "Photography",

    // Step 2: Social
    instagram: "",
    youtube: "",
    facebook: "",
    linkedin: "",
    primaryPlatform: "Instagram",

    // Step 3: Creator Details
    bio: "",
    about: "",
    secondaryNiches: [] as string[],
    topicsOfExpertise: [] as string[],
    contentLanguages: ["Hindi"],
    contentFormats: ["Reels", "Posts"],
    experienceLevel: "Intermediate",
    audienceLocation: "Chhattisgarh, India",

    // Step 4: Portfolio
    portfolioItems: [
      { id: "1", title: "", url: "", type: "Image", description: "" },
    ],

    // Step 5: Collaboration
    paidCollaborations: true,
    barterCollaborations: false,
    eventAppearances: true,
    photographyProjects: true,
    videographyProjects: true,
    startingRate: "₹10,000",
    preferredContact: "Email or WhatsApp",
    availability: "Open for brand campaigns and creator collaborations",
    isPublic: true,
  });

  // Check Waiting Room admission first
  useEffect(() => {
    async function checkAdmission() {
      try {
        setCheckingCapacity(true);
        const savedToken = tokenParam || localStorage.getItem("grovyn_admission_token");

        // Check platform capacity
        const capacityCheck = await api.waitingRoom.check({});
        if (!capacityCheck.allowed && !savedToken) {
          // Redirect to waiting room
          const ref = capacityCheck.queueEntry?.queueReference;
          router.replace(`/waiting-room${ref ? `?ref=${ref}` : ""}`);
          return;
        }

        setIsAdmitted(true);

        // Check if user already has an existing draft profile
        try {
          const existing = await api.creators.getMyProfile();
          if (existing) {
            setFormData((prev) => ({
              ...prev,
              fullName: existing.fullName || prev.fullName,
              displayName: existing.displayName || prev.displayName,
              profilePhoto: existing.profilePhoto || prev.profilePhoto,
              city: existing.city || prev.city,
              district: existing.district || prev.district,
              primaryCategory: existing.primaryCategory || prev.primaryCategory,
              bio: existing.bio || prev.bio,
              about: existing.about || prev.about,
              secondaryNiches: existing.secondaryNiches || prev.secondaryNiches,
              experienceLevel: existing.experienceLevel || prev.experienceLevel,
              instagram: existing.socialLinks?.instagram || prev.instagram,
              youtube: existing.socialLinks?.youtube || prev.youtube,
              portfolioItems: existing.portfolioItems && existing.portfolioItems.length > 0 ? existing.portfolioItems : prev.portfolioItems,
            }));
            if (existing.registrationState === "UNDER_REVIEW" || existing.registrationState === "APPROVED") {
              setSubmitted(true);
              setAppRef(existing.applicationReference);
            }
          }
        } catch {
          // Guest or not signed in yet
        }
      } catch (err: any) {
        setError(err.message || "Failed to verify platform capacity.");
      } finally {
        setCheckingCapacity(false);
      }
    }

    void checkAdmission();
  }, [tokenParam, router]);

  const handleNext = () => {
    if (currentStep === 1) {
      if (!formData.fullName.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (!formData.displayName.trim()) {
        setFormData({ ...formData, displayName: formData.fullName });
      }
    }
    if (currentStep === 2) {
      if (!formData.instagram.trim()) {
        setError("Instagram username or handle is mandatory.");
        return;
      }
    }
    setError(null);
    setCurrentStep((s) => Math.min(STEPS.length, s + 1));
  };

  const handleBack = () => {
    setError(null);
    setCurrentStep((s) => Math.max(1, s - 1));
  };

  const addPortfolioRow = () => {
    setFormData({
      ...formData,
      portfolioItems: [
        ...formData.portfolioItems,
        { id: Date.now().toString(), title: "", url: "", type: "Image", description: "" },
      ],
    });
  };

  const removePortfolioRow = (index: number) => {
    const updated = formData.portfolioItems.filter((_, i) => i !== index);
    setFormData({ ...formData, portfolioItems: updated.length ? updated : [{ id: "1", title: "", url: "", type: "Image", description: "" }] });
  };

  const handleSubmit = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        fullName: formData.fullName,
        displayName: formData.displayName || formData.fullName,
        profilePhoto: formData.profilePhoto || null,
        city: formData.city,
        district: formData.district,
        state: formData.state,
        country: formData.country,
        preferredLanguage: formData.preferredLanguage,
        primaryCategory: formData.primaryCategory,
        secondaryNiches: formData.secondaryNiches,
        bio: formData.bio,
        about: formData.about,
        topicsOfExpertise: formData.topicsOfExpertise,
        contentLanguages: formData.contentLanguages,
        contentFormats: formData.contentFormats,
        experienceLevel: formData.experienceLevel,
        audienceLocation: formData.audienceLocation,
        socialLinks: {
          instagram: formData.instagram,
          youtube: formData.youtube,
          facebook: formData.facebook,
          linkedin: formData.linkedin,
          primaryPlatform: formData.primaryPlatform,
        },
        portfolioItems: formData.portfolioItems.filter((p) => p.title || p.url),
        collaborationPreferences: {
          paidCollaborations: formData.paidCollaborations,
          barterCollaborations: formData.barterCollaborations,
          eventAppearances: formData.eventAppearances,
          photographyProjects: formData.photographyProjects,
          videographyProjects: formData.videographyProjects,
          startingRate: formData.startingRate,
          preferredContact: formData.preferredContact,
          availability: formData.availability,
        },
        isPublic: formData.isPublic,
      };

      const result = await api.creators.submitApplication(payload);
      setSubmitted(true);
      setAppRef(result.applicationReference);
    } catch (err: any) {
      if (err.isAuthError) {
        // Must sign in/sign up first
        router.push("/signup?next=/onboarding");
      } else {
        setError(err.message || "Failed to submit application. Please check all fields.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (checkingCapacity) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="size-10 rounded-full border-3 border-emerald-600 border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-ink-500 font-medium">Connecting to Grovyn admissions…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand-50 text-ink-900 flex flex-col justify-between">
      {/* ── Header ──────────────────────────────────────────── */}
      <header className="border-b border-sand-200 bg-white sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/"><Logo subtitle="Creator Onboarding" /></Link>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Admission Pass Active
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Container ──────────────────────────────────── */}
      <main className="max-w-2xl w-full mx-auto px-4 py-10 flex-1">
        {submitted ? (
          /* ── SUBMISSION CONFIRMATION ── */
          <div className="bg-white rounded-3xl border border-sand-200 p-8 sm:p-12 text-center shadow-xs space-y-6">
            <div className="size-20 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="size-10" />
            </div>

            <div>
              <span className="text-xs font-bold font-mono uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                APPLICATION REFERENCE: {appRef}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-950 mt-4">
                &ldquo;Your application has been received.&rdquo;
              </h1>
              <p className="text-sm text-ink-600 mt-3 leading-relaxed max-w-md mx-auto">
                &ldquo;Our team will review your creator profile. You can return anytime to check your application status.&rdquo;
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-sand-50 border border-sand-200 text-left text-xs space-y-2 max-w-md mx-auto">
              <div className="flex justify-between">
                <span className="text-ink-500">Applicant:</span>
                <span className="font-semibold text-ink-900">{formData.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Primary Category:</span>
                <span className="font-semibold text-ink-900">{formData.primaryCategory}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Region:</span>
                <span className="font-semibold text-ink-900">{formData.city}, Chhattisgarh</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Status:</span>
                <span className="font-semibold text-amber-700">UNDER_REVIEW</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/dashboard"
                className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs shadow-xs"
              >
                Go to Creator Dashboard
              </Link>
              <Link
                href="/creators"
                className="px-6 py-3 rounded-xl border border-sand-300 bg-white hover:bg-sand-50 text-ink-800 font-semibold text-xs"
              >
                Explore Creator Directory
              </Link>
            </div>
          </div>
        ) : (
          /* ── MULTI-STEP ONBOARDING FORM ── */
          <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-10 shadow-xs">
            {/* Step Progress Header */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1]?.title || ""}
                </span>
                <span className="text-xs font-medium text-ink-500">
                  {Math.round((currentStep / STEPS.length) * 100)}% Complete
                </span>
              </div>
              <div className="w-full h-1.5 bg-sand-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
                />
              </div>
            </div>

            {error && (
              <div className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* ── STEP 1: BASIC IDENTITY ──────────────────────── */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">Full Legal Name *</label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">Public Display / Brand Name</label>
                  <input
                    type="text"
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    placeholder="e.g. Rahul Sharma Visuals (defaults to full name)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">Profile Photo URL</label>
                  <input
                    type="url"
                    value={formData.profilePhoto}
                    onChange={(e) => setFormData({ ...formData, profilePhoto: e.target.value })}
                    placeholder="https://... (direct image link or Unsplash / Instagram photo)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                  />
                  <p className="text-[11px] text-ink-500 mt-1">High-resolution portrait recommended.</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-ink-800 mb-1">City / Town</label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="e.g. Raipur"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink-800 mb-1">District</label>
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                    >
                      {CHHATTISGARH_DISTRICTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-ink-800 mb-1">State & Country</label>
                    <input
                      disabled
                      value="Chhattisgarh, India"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 text-xs bg-sand-100 text-ink-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink-800 mb-1">Primary Creator Category *</label>
                    <select
                      value={formData.primaryCategory}
                      onChange={(e) => setFormData({ ...formData, primaryCategory: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* ── STEP 2: SOCIAL PRESENCE ─────────────────────── */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <p className="text-xs text-ink-600 mb-2">
                  Instagram username is mandatory for creator presence verification. Other social connections are self-reported.
                </p>

                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">Instagram Profile / Handle *</label>
                  <div className="relative">
                    <Instagram className="size-4 text-pink-600 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={formData.instagram}
                      onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                      placeholder="@username or https://instagram.com/..."
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">YouTube Channel URL</label>
                  <div className="relative">
                    <Youtube className="size-4 text-red-600 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={formData.youtube}
                      onChange={(e) => setFormData({ ...formData, youtube: e.target.value })}
                      placeholder="https://youtube.com/@channel"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">Facebook Page / Profile URL</label>
                  <input
                    type="url"
                    value={formData.facebook}
                    onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                    placeholder="https://facebook.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    value={formData.linkedin}
                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">Primary Platform</label>
                  <select
                    value={formData.primaryPlatform}
                    onChange={(e) => setFormData({ ...formData, primaryPlatform: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                  >
                    <option>Instagram</option>
                    <option>YouTube</option>
                    <option>LinkedIn</option>
                    <option>Blog / Website</option>
                  </select>
                </div>
              </div>
            )}

            {/* ── STEP 3: CREATOR INFO ────────────────────────── */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">Professional Bio (Short)</label>
                  <input
                    type="text"
                    maxLength={160}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="One-line summary for creator cards and directory search…"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">About You & Your Creative Craft</label>
                  <textarea
                    rows={4}
                    value={formData.about}
                    onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                    placeholder="Describe your creative journey, past projects, equipment used, and storytelling approach…"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-ink-800 mb-1">Experience Level</label>
                    <select
                      value={formData.experienceLevel}
                      onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                    >
                      <option>Beginner (1-2 yrs)</option>
                      <option>Intermediate (2-4 yrs)</option>
                      <option>Professional (5+ yrs)</option>
                      <option>Master / Industry Veteran</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink-800 mb-1">Target Audience Location</label>
                    <input
                      type="text"
                      value={formData.audienceLocation}
                      onChange={(e) => setFormData({ ...formData, audienceLocation: e.target.value })}
                      placeholder="e.g. Raipur, Bilaspur, Central India"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── STEP 4: PORTFOLIO ───────────────────────────── */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-ink-600">
                    Add links to your best photographs, video reels, or case studies.
                  </p>
                  <button
                    type="button"
                    onClick={addPortfolioRow}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    <Plus className="size-3.5" /> Add item
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.portfolioItems.map((item, index) => (
                    <div key={item.id || index} className="p-3.5 rounded-2xl border border-sand-200 bg-sand-50/50 space-y-2 relative">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-ink-500 uppercase tracking-wider">Item #{index + 1}</span>
                        {formData.portfolioItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePortfolioRow(index)}
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const updated = [...formData.portfolioItems];
                            if (updated[index]) {
                              updated[index] = { ...updated[index], title: e.target.value };
                              setFormData({ ...formData, portfolioItems: updated });
                            }
                          }}
                          placeholder="Project title (e.g. Bastar Drone Reel)"
                          className="w-full px-3 py-2 rounded-lg border border-sand-300 text-xs bg-white focus:outline-emerald-600"
                        />
                        <input
                          type="url"
                          value={item.url}
                          onChange={(e) => {
                            const updated = [...formData.portfolioItems];
                            if (updated[index]) {
                              updated[index] = { ...updated[index], url: e.target.value };
                              setFormData({ ...formData, portfolioItems: updated });
                            }
                          }}
                          placeholder="Image URL or Video link"
                          className="w-full px-3 py-2 rounded-lg border border-sand-300 text-xs bg-white focus:outline-emerald-600"
                        />
                      </div>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...formData.portfolioItems];
                          if (updated[index]) {
                            updated[index] = { ...updated[index], description: e.target.value };
                            setFormData({ ...formData, portfolioItems: updated });
                          }
                        }}
                        placeholder="Short description of this work…"
                        className="w-full px-3 py-1.5 rounded-lg border border-sand-300 text-xs bg-white focus:outline-emerald-600"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── STEP 5: COLLABORATION PREFERENCES ───────────── */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <p className="text-xs text-ink-600">
                  Rates are private by default and visible only in direct brand discussions.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <label className="flex items-center gap-2 p-3 rounded-xl border border-sand-200 bg-sand-50/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.paidCollaborations}
                      onChange={(e) => setFormData({ ...formData, paidCollaborations: e.target.checked })}
                      className="rounded text-emerald-600"
                    />
                    <span className="text-xs font-semibold text-ink-800">Paid Collaborations</span>
                  </label>

                  <label className="flex items-center gap-2 p-3 rounded-xl border border-sand-200 bg-sand-50/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.barterCollaborations}
                      onChange={(e) => setFormData({ ...formData, barterCollaborations: e.target.checked })}
                      className="rounded text-emerald-600"
                    />
                    <span className="text-xs font-semibold text-ink-800">Barter / Gifting Campaigns</span>
                  </label>

                  <label className="flex items-center gap-2 p-3 rounded-xl border border-sand-200 bg-sand-50/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.photographyProjects}
                      onChange={(e) => setFormData({ ...formData, photographyProjects: e.target.checked })}
                      className="rounded text-emerald-600"
                    />
                    <span className="text-xs font-semibold text-ink-800">Photography Projects</span>
                  </label>

                  <label className="flex items-center gap-2 p-3 rounded-xl border border-sand-200 bg-sand-50/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.videographyProjects}
                      onChange={(e) => setFormData({ ...formData, videographyProjects: e.target.checked })}
                      className="rounded text-emerald-600"
                    />
                    <span className="text-xs font-semibold text-ink-800">Videography / Reels</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-ink-800 mb-1">Optional Starting Budget</label>
                    <input
                      type="text"
                      value={formData.startingRate}
                      onChange={(e) => setFormData({ ...formData, startingRate: e.target.value })}
                      placeholder="e.g. ₹10,000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink-800 mb-1">Preferred Contact Method</label>
                    <input
                      type="text"
                      value={formData.preferredContact}
                      onChange={(e) => setFormData({ ...formData, preferredContact: e.target.value })}
                      placeholder="e.g. Platform Messages / Email"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs bg-sand-50/40 focus:outline-emerald-600"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-bold text-emerald-900">
                    <ShieldCheck className="size-4 text-emerald-700" />
                    Consent & Terms
                  </div>
                  <p className="text-emerald-800 text-[11px] leading-relaxed">
                    By submitting, you agree to publish your approved creator portfolio in the Grovyn public directory. You can edit or unpublish your profile at any time from your dashboard.
                  </p>
                </div>
              </div>
            )}

            {/* ── Navigation Buttons ───────────────────────────── */}
            <div className="mt-8 pt-6 border-t border-sand-200 flex items-center justify-between">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-sand-300 text-xs font-semibold text-ink-700 hover:bg-sand-50 cursor-pointer"
                >
                  <ArrowLeft className="size-3.5" /> Back
                </button>
              ) : (
                <div />
              )}

              {currentStep < STEPS.length ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-ink-900 hover:bg-ink-800 text-white text-xs font-semibold cursor-pointer shadow-xs"
                >
                  Continue <ArrowRight className="size-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-8 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer shadow-md disabled:opacity-50"
                >
                  {saving ? "Submitting Application…" : "Submit Creator Application"}
                  <CheckCircle2 className="size-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="border-t border-sand-200 py-6 text-center text-xs text-ink-500 bg-white">
        © {new Date().getFullYear()} Grovyn Creator Network. Built for Chhattisgarh.
      </footer>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="size-10 rounded-full border-3 border-emerald-600 border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-ink-500 font-medium">Connecting to Grovyn admissions…</p>
        </div>
      </div>
    }>
      <OnboardingContent />
    </Suspense>
  );
}
