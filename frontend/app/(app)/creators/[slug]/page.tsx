"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { api, type CreatorDetail } from "@/lib/api";
import {
  MapPin,
  CheckCircle2,
  Share2,
  Copy,
  MessageCircle,
  ExternalLink,
  Instagram,
  Youtube,
  Globe,
  Sparkles,
  Calendar,
  Briefcase,
  Layers,
  ArrowLeft,
  Mail,
  Send,
  X,
} from "lucide-react";

export default function CreatorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [creator, setCreator] = useState<CreatorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquirySent, setEnquirySent] = useState(false);
  const [enquiryData, setEnquiryData] = useState({
    businessName: "",
    contactPerson: "",
    email: "",
    message: "",
  });

  useEffect(() => {
    api.creators
      .getBySlug(slug)
      .then((data) => setCreator(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      void api.creators.share(slug);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleWhatsAppShare = () => {
    if (typeof window !== "undefined" && creator) {
      const text = encodeURIComponent(
        `Check out ${creator.displayName || creator.fullName}'s verified creator profile on Grovyn Creator Network: ${window.location.href}`
      );
      window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
      void api.creators.share(slug);
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.brands.submitEnquiry({
        businessName: enquiryData.businessName,
        contactPerson: enquiryData.contactPerson,
        email: enquiryData.email,
        industry: "Campaign Enquiry",
        message: `Inquiry for creator: ${creator?.fullName} (${creator?.slug}):\n\n${enquiryData.message}`,
      });
      setEnquirySent(true);
    } catch {
      alert("Failed to send enquiry. Please email tech@grovyn.in");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="size-10 rounded-full border-3 border-emerald-600 border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-ink-500 font-medium">Loading creator profile…</p>
        </div>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="min-h-screen bg-sand-50 flex flex-col justify-between">
        <header className="border-b border-sand-200 bg-white p-4">
          <div className="max-w-5xl mx-auto flex justify-between items-center">
            <Link href="/"><Logo subtitle="Creator Network" /></Link>
            <Link href="/creators" className="text-xs font-semibold text-emerald-700">Explore Creators</Link>
          </div>
        </header>
        <div className="text-center py-20 px-4">
          <h1 className="text-2xl font-bold text-ink-950">Creator Profile Not Found</h1>
          <p className="text-sm text-ink-600 mt-2">
            The profile you are looking for may be private, under review, or moved.
          </p>
          <Link
            href="/creators"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
          >
            <ArrowLeft className="size-3.5" /> Return to Directory
          </Link>
        </div>
        <footer className="border-t border-sand-200 py-6 text-center text-xs text-ink-500">
          Grovyn Creator Network
        </footer>
      </div>
    );
  }

  const social = creator.socialLinks || {};
  const collab = creator.collaborationPreferences || {};
  const portfolio: any[] = Array.isArray(creator.portfolioItems) ? creator.portfolioItems : [];

  return (
    <div className="min-h-screen bg-sand-50 text-ink-900 flex flex-col justify-between">
      {/* ── Top Header ──────────────────────────────────────── */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/90 border-b border-sand-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/creators" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-ink-950">
            <ArrowLeft className="size-4" />
            Back to Directory
          </Link>

          <Link href="/">
            <Logo subtitle="Profile" />
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={handleWhatsAppShare}
              className="size-9 rounded-lg border border-sand-200 bg-white hover:bg-emerald-50 text-emerald-700 flex items-center justify-center transition-colors cursor-pointer"
              title="Share on WhatsApp"
            >
              <MessageCircle className="size-4" />
            </button>
            <button
              onClick={handleCopyLink}
              className="size-9 rounded-lg border border-sand-200 bg-white hover:bg-sand-100 text-ink-700 flex items-center justify-center transition-colors cursor-pointer"
              title="Copy Profile Link"
            >
              <Share2 className="size-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Profile Container ─────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-10">
        {/* ── Hero Card ─────────────────────────────────────── */}
        <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-10 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8">
            {/* Avatar */}
            <div className="size-28 sm:size-36 rounded-2xl bg-sand-200 overflow-hidden relative shrink-0 border-2 border-white shadow-sm">
              {creator.profilePhoto ? (
                <img
                  src={creator.profilePhoto}
                  alt={creator.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-3xl font-black text-ink-400">
                  {creator.fullName.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            {/* Basic Info */}
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                  {creator.primaryCategory}
                </span>
                {creator.isVerified && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="size-3 fill-emerald-600 text-white" /> Verified Creator
                  </span>
                )}
                {creator.experienceLevel && (
                  <span className="text-xs text-ink-500 bg-sand-100 px-2 py-0.5 rounded-md">
                    {creator.experienceLevel}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-ink-950 tracking-tight">
                {creator.displayName || creator.fullName}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink-600">
                <span className="flex items-center gap-1 text-ink-700">
                  <MapPin className="size-3.5 text-emerald-700" />
                  {creator.city}, {creator.district}, {creator.state}
                </span>
                {creator.preferredLanguage && (
                  <span>Language: {creator.preferredLanguage}</span>
                )}
              </div>

              {creator.bio && (
                <p className="text-sm text-ink-700 pt-1 leading-relaxed max-w-2xl font-normal">
                  {creator.bio}
                </p>
              )}

              {/* Social Links */}
              <div className="flex flex-wrap items-center gap-2 pt-3">
                {social.instagram && (
                  <a
                    href={social.instagram.startsWith("http") ? social.instagram : `https://instagram.com/${social.instagram.replace("@", "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sand-100 hover:bg-sand-200 text-ink-800 text-xs font-semibold transition-colors"
                  >
                    <Instagram className="size-3.5 text-pink-600" /> Instagram
                  </a>
                )}
                {social.youtube && (
                  <a
                    href={social.youtube.startsWith("http") ? social.youtube : `https://youtube.com/${social.youtube}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sand-100 hover:bg-sand-200 text-ink-800 text-xs font-semibold transition-colors"
                  >
                    <Youtube className="size-3.5 text-red-600" /> YouTube
                  </a>
                )}
                {social.website && (
                  <a
                    href={social.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sand-100 hover:bg-sand-200 text-ink-800 text-xs font-semibold transition-colors"
                  >
                    <Globe className="size-3.5 text-blue-600" /> Website
                  </a>
                )}
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col w-full sm:w-auto gap-2.5 shrink-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-sand-100">
              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className="w-full sm:w-44 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs shadow-sm transition-colors text-center cursor-pointer"
              >
                Work with Creator
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full sm:w-44 px-5 py-2.5 rounded-xl border border-sand-200 bg-white hover:bg-sand-50 text-ink-800 font-semibold text-xs transition-colors text-center cursor-pointer"
              >
                {copied ? "Link Copied!" : "Share Profile"}
              </button>
            </div>
          </div>
        </div>

        {/* ── Content Grid: Left Column Details & Right Column Collab ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (2 Cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* About the Creator */}
            {creator.about && (
              <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-8 space-y-3">
                <h2 className="text-lg font-bold text-ink-950">About {creator.displayName || creator.fullName}</h2>
                <p className="text-sm text-ink-600 leading-relaxed whitespace-pre-line">
                  {creator.about}
                </p>
              </div>
            )}

            {/* Portfolio Showcase */}
            <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-ink-950">Portfolio & Featured Work</h2>
                  <p className="text-xs text-ink-500 mt-0.5">Original content and visual highlights</p>
                </div>
                <span className="text-xs font-semibold text-ink-500">{portfolio.length} items</span>
              </div>

              {portfolio.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {portfolio.map((item: any, idx: number) => (
                    <div
                      key={item.id || idx}
                      className="rounded-2xl border border-sand-200 overflow-hidden bg-sand-50 flex flex-col justify-between"
                    >
                      {item.url && item.url.match(/\.(jpeg|jpg|gif|png|webp)/i) ? (
                        <div className="aspect-16/10 bg-sand-200 overflow-hidden">
                          <img
                            src={item.url}
                            alt={item.title || "Portfolio work"}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="aspect-16/10 bg-emerald-900/10 flex items-center justify-center p-4 text-center">
                          <span className="text-xs font-medium text-emerald-800">Featured Content</span>
                        </div>
                      )}
                      <div className="p-4">
                        <h4 className="text-sm font-bold text-ink-950">{item.title || "Untitled Project"}</h4>
                        {item.description && (
                          <p className="text-xs text-ink-600 mt-1 leading-relaxed line-clamp-2">
                            {item.description}
                          </p>
                        )}
                        {item.url && !item.url.match(/\.(jpeg|jpg|gif|png|webp)/i) && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                          >
                            View link <ExternalLink className="size-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center border border-dashed border-sand-200 rounded-2xl bg-sand-50/50">
                  <p className="text-xs text-ink-500">Portfolio items will appear here once published.</p>
                </div>
              )}
            </div>

            {/* Content Formats & Topics */}
            <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-bold text-ink-950">Expertise & Content Formats</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-ink-500 mb-2">Content Formats</h4>
                  <div className="flex flex-wrap gap-2">
                    {(creator.contentFormats.length > 0 ? creator.contentFormats : ["Reels", "Posts"]).map((fmt) => (
                      <span key={fmt} className="text-xs font-semibold bg-sand-100 text-ink-800 px-3 py-1.5 rounded-lg">
                        {fmt}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-ink-500 mb-2">Topics & Niches</h4>
                  <div className="flex flex-wrap gap-2">
                    {(creator.secondaryNiches.length > 0 ? creator.secondaryNiches : [creator.primaryCategory]).map((niche) => (
                      <span key={niche} className="text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg">
                        {niche}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Collab Preferences) */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-bold text-ink-950 flex items-center gap-2">
                <Briefcase className="size-5 text-emerald-700" />
                Collaboration Preferences
              </h2>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-sand-100">
                  <span className="text-ink-500">Paid Campaigns</span>
                  <span className="font-bold text-ink-950">
                    {collab.paidCollaborations !== false ? "Open to offers" : "Not accepted"}
                  </span>
                </div>

                <div className="flex justify-between py-2 border-b border-sand-100">
                  <span className="text-ink-500">Barter / Gifting</span>
                  <span className="font-bold text-ink-950">
                    {collab.barterCollaborations ? "Selectively open" : "Paid only"}
                  </span>
                </div>

                <div className="flex justify-between py-2 border-b border-sand-100">
                  <span className="text-ink-500">Event Appearances</span>
                  <span className="font-bold text-ink-950">
                    {collab.eventAppearances ? "Available" : "No"}
                  </span>
                </div>

                <div className="flex justify-between py-2 border-b border-sand-100">
                  <span className="text-ink-500">Audience Location</span>
                  <span className="font-bold text-ink-950">
                    {creator.audienceLocation || "Chhattisgarh & India"}
                  </span>
                </div>

                {collab.startingRate && (
                  <div className="flex justify-between py-2 border-b border-sand-100">
                    <span className="text-ink-500">Starting Budget</span>
                    <span className="font-bold text-emerald-800">{collab.startingRate}</span>
                  </div>
                )}

                {collab.availability && (
                  <div className="py-2">
                    <span className="text-ink-500 block mb-1">Availability</span>
                    <p className="font-medium text-ink-800">{collab.availability}</p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className="w-full py-3 rounded-xl bg-ink-900 hover:bg-ink-800 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
              >
                Initiate Collaboration
              </button>
            </div>

            {/* Verification & Trust Badge */}
            <div className="bg-sand-100/60 rounded-3xl border border-sand-200 p-6 text-xs text-ink-600 space-y-2">
              <div className="flex items-center gap-2 font-bold text-ink-900">
                <CheckCircle2 className="size-4 text-emerald-700" />
                Authenticity Guaranteed
              </div>
              <p className="leading-relaxed">
                Profile reviewed under the Grovyn Creator Network framework. Contact directly through our platform for verified project security.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* ── Enquiry Modal ────────────────────────────────────── */}
      {enquiryOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-sand-200 shadow-xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => {
                setEnquiryOpen(false);
                setEnquirySent(false);
              }}
              className="absolute top-5 right-5 text-ink-400 hover:text-ink-700"
            >
              <X className="size-5" />
            </button>

            {enquirySent ? (
              <div className="text-center py-6 space-y-4">
                <div className="size-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="size-8" />
                </div>
                <h3 className="text-xl font-bold text-ink-950">Enquiry Sent Successfully!</h3>
                <p className="text-xs text-ink-600 leading-relaxed max-w-sm mx-auto">
                  Your collaboration brief for {creator.displayName || creator.fullName} has been submitted. Our team will forward your request to the creator.
                </p>
                <button
                  onClick={() => {
                    setEnquiryOpen(false);
                    setEnquirySent(false);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-ink-900 text-white text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-ink-950">Connect with {creator.displayName || creator.fullName}</h3>
                  <p className="text-xs text-ink-500 mt-0.5">Send a campaign proposal or collaboration inquiry.</p>
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-ink-700 mb-1">Company / Brand Name</label>
                    <input
                      required
                      type="text"
                      value={enquiryData.businessName}
                      onChange={(e) => setEnquiryData({ ...enquiryData, businessName: e.target.value })}
                      placeholder="e.g. Bastar Crafts Co."
                      className="w-full px-3 py-2 rounded-lg border border-sand-300 text-xs focus:outline-emerald-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-ink-700 mb-1">Contact Person</label>
                      <input
                        required
                        type="text"
                        value={enquiryData.contactPerson}
                        onChange={(e) => setEnquiryData({ ...enquiryData, contactPerson: e.target.value })}
                        placeholder="Your name"
                        className="w-full px-3 py-2 rounded-lg border border-sand-300 text-xs focus:outline-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink-700 mb-1">Work Email</label>
                      <input
                        required
                        type="email"
                        value={enquiryData.email}
                        onChange={(e) => setEnquiryData({ ...enquiryData, email: e.target.value })}
                        placeholder="you@company.com"
                        className="w-full px-3 py-2 rounded-lg border border-sand-300 text-xs focus:outline-emerald-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-ink-700 mb-1">Campaign Brief / Message</label>
                    <textarea
                      required
                      rows={4}
                      value={enquiryData.message}
                      onChange={(e) => setEnquiryData({ ...enquiryData, message: e.target.value })}
                      placeholder="Describe the campaign, desired deliverables (e.g. 2 Reels), timeline, and budget range…"
                      className="w-full px-3 py-2 rounded-lg border border-sand-300 text-xs focus:outline-emerald-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer mt-2"
                >
                  Send Collaboration Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="border-t border-sand-200 bg-white py-6 text-xs text-ink-500 text-center">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Grovyn Creator Network • Verified Profile</span>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-ink-900">Home</Link>
            <Link href="/creators" className="hover:text-ink-900">Directory</Link>
            <Link href="/privacy" className="hover:text-ink-900">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
