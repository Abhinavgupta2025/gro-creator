"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { api, type CreatorSummary } from "@/lib/api";
import {
  Camera,
  Video,
  Film,
  Utensils,
  Compass,
  Shirt,
  Sparkles,
  Music,
  Palette,
  Laugh,
  GraduationCap,
  Cpu,
  Dumbbell,
  Gamepad2,
  Heart,
  Briefcase,
  Globe,
  MoreHorizontal,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  MapPin,
  Users,
} from "lucide-react";

const CATEGORIES = [
  { name: "Photography", icon: Camera, count: "50+ Creators" },
  { name: "Videography", icon: Video, count: "40+ Creators" },
  { name: "Film", icon: Film, count: "25+ Filmmakers" },
  { name: "Food", icon: Utensils, count: "60+ Food Bloggers" },
  { name: "Travel", icon: Compass, count: "45+ Travel Creators" },
  { name: "Fashion", icon: Shirt, count: "35+ Stylists" },
  { name: "Lifestyle", icon: Sparkles, count: "80+ Storytellers" },
  { name: "Music", icon: Music, count: "30+ Musicians" },
  { name: "Art", icon: Palette, count: "40+ Artists" },
  { name: "Comedy", icon: Laugh, count: "20+ Comedians" },
  { name: "Education", icon: GraduationCap, count: "30+ Educators" },
  { name: "Technology", icon: Cpu, count: "15+ Tech Creators" },
  { name: "Fitness", icon: Dumbbell, count: "25+ Trainers" },
  { name: "Gaming", icon: Gamepad2, count: "20+ Streamers" },
  { name: "Beauty", icon: Heart, count: "30+ Creators" },
  { name: "Business", icon: Briefcase, count: "20+ Entrepreneurs" },
  { name: "Culture", icon: Globe, count: "50+ Folk & Heritage" },
  { name: "Other", icon: MoreHorizontal, count: "All Creative Talents" },
];

const FAQS = [
  {
    q: "Who can join?",
    a: "Anyone creating content in Chhattisgarh or beyond — photographers, filmmakers, writers, educators, artists, food reviewers, influencers, and independent creative professionals.",
  },
  {
    q: "Is registration free?",
    a: "Yes, joining the Grovyn Creator Network, creating your portfolio profile, and browsing campaigns is 100% free.",
  },
  {
    q: "Do I need a minimum number of followers?",
    a: "No. We believe talent and craft matter above follower counts. A photographer with 500 followers is just as welcome and valuable as an influencer with 500,000.",
  },
  {
    q: "Can photographers and filmmakers join?",
    a: "Absolutely. The platform is designed specifically with portfolio showcases for visual artists, cinematographers, drone operators, and editors.",
  },
  {
    q: "How do brands discover creators?",
    a: "Brands browse our public directory, filter by niche, city, platform, and audience reach, view verified portfolios, and send direct campaign briefs or enquiries.",
  },
  {
    q: "How can I apply for campaigns?",
    a: "Once your profile is reviewed and activated, you can browse verified brand opportunities in your creator dashboard and submit pitches in one click.",
  },
  {
    q: "Does joining guarantee brand collaborations?",
    a: "No. We maintain honesty: joining gives you professional visibility and access to brand opportunities, but selection depends on matching campaign requirements and brand decisions.",
  },
  {
    q: "How can I verify my profile?",
    a: "During onboarding or from your dashboard, submit your public social links and proof of original work. Our moderation team reviews each application manually.",
  },
  {
    q: "How can I contact the platform?",
    a: "Reach our community and partnerships team at tech@grovyn.in or through the support options inside your workspace.",
  },
];

export default function LandingPage() {
  const [featuredCreators, setFeaturedCreators] = useState<CreatorSummary[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    api.creators
      .getFeatured()
      .then((data) => {
        setFeaturedCreators(data);
      })
      .catch(() => {})
      .finally(() => setLoadingFeatured(false));
  }, []);

  return (
    <div className="min-h-screen bg-sand-50 text-ink-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* ── Navigation ────────────────────────────────────── */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-sand-50/90 border-b border-sand-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <Logo subtitle="Creator Network" />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-ink-700">
            <Link href="/creators" className="hover:text-ink-950 transition-colors">
              Explore Creators
            </Link>
            <Link href="/for-brands" className="hover:text-ink-950 transition-colors">
              For Brands
            </Link>
            <Link href="/about" className="hover:text-ink-950 transition-colors">
              About
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-ink-700 hover:text-ink-950 px-3 py-1.5 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-white bg-ink-900 hover:bg-ink-800 px-4 py-2 rounded-lg transition-colors shadow-sm"
            >
              Join the Network
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero Section ──────────────────────────────────── */}
      <section className="relative pt-20 pb-24 overflow-hidden border-b border-sand-200 bg-gradient-to-b from-white to-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-semibold tracking-wider uppercase mb-8 shadow-xs">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            THE CREATOR COMMUNITY OF CHHATTISGARH
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-ink-950 tracking-tight max-w-4xl mx-auto leading-[1.08]">
            Your talent deserves to be <span className="text-emerald-700 underline decoration-emerald-300 underline-offset-8">discovered.</span>
          </h1>

          <p className="mt-6 text-xl sm:text-2xl text-ink-700 max-w-2xl mx-auto font-medium">
            One place to showcase your work, connect with brands and discover opportunities.
          </p>

          <p className="mt-3 text-base text-ink-500 max-w-xl mx-auto">
            Whether you&apos;re a content creator, photographer, filmmaker, artist, YouTuber or storyteller, there&apos;s a place for you here.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/onboarding"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-base font-semibold text-white bg-emerald-700 hover:bg-emerald-800 px-7 py-3.5 rounded-xl shadow-md transition-all hover:scale-[1.01]"
            >
              Join as a Creator
              <ArrowRight className="size-5" />
            </Link>
            <Link
              href="/brand/enquire"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-base font-medium text-ink-800 bg-white hover:bg-sand-100 border border-sand-300 px-7 py-3.5 rounded-xl shadow-xs transition-colors"
            >
              I&apos;m a Brand / Business
            </Link>
          </div>

          <p className="mt-4 text-xs font-medium text-ink-500">
            Free to join. Built for creators. Open to everyone with a story to tell.
          </p>
        </div>
      </section>

      {/* ── Community Introduction ────────────────────────── */}
      <section className="py-20 border-b border-sand-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center sm:text-left">
            <div className="p-6 rounded-2xl bg-sand-50 border border-sand-200">
              <div className="size-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                <MapPin className="size-6" />
              </div>
              <h3 className="text-lg font-bold text-ink-950">Rooted in Chhattisgarh</h3>
              <p className="mt-2 text-sm text-ink-600 leading-relaxed">
                From the bustling streets of Raipur and Bilaspur to the waterfalls of Bastar, spotlighting regional storytellers with pride.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-sand-50 border border-sand-200">
              <div className="size-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                <ShieldCheck className="size-6" />
              </div>
              <h3 className="text-lg font-bold text-ink-950">Verified & Moderated</h3>
              <p className="mt-2 text-sm text-ink-600 leading-relaxed">
                Every profile and campaign is reviewed by our team to guarantee authentic talent, honest follower insights, and transparent pay.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-sand-50 border border-sand-200">
              <div className="size-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                <Users className="size-6" />
              </div>
              <h3 className="text-lg font-bold text-ink-950">Direct Brand Access</h3>
              <p className="mt-2 text-sm text-ink-600 leading-relaxed">
                No middleman commissions. Brands view your portfolio and initiate direct collaborations with clear deliverables.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why Join Section ──────────────────────────────── */}
      <section className="py-24 border-b border-sand-200 bg-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-950 tracking-tight">
              Why join the network?
            </h2>
            <p className="mt-4 text-base text-ink-600">
              Everything you need to turn your passion into professional growth and meaningful business relationships.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-7 rounded-2xl border border-sand-200 shadow-xs hover:border-emerald-300 transition-all">
              <span className="text-xs font-bold text-emerald-700 tracking-wider uppercase">01</span>
              <h3 className="text-lg font-bold text-ink-950 mt-2">SHOWCASE YOUR WORK</h3>
              <p className="mt-2 text-sm text-ink-600 leading-relaxed">
                Build a professional creator profile and display your portfolio with high-resolution imagery and video reels.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-sand-200 shadow-xs hover:border-emerald-300 transition-all">
              <span className="text-xs font-bold text-emerald-700 tracking-wider uppercase">02</span>
              <h3 className="text-lg font-bold text-ink-950 mt-2">GET DISCOVERED</h3>
              <p className="mt-2 text-sm text-ink-600 leading-relaxed">
                Become discoverable to brands, businesses, agencies, and fellow creators seeking local creative talent.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-sand-200 shadow-xs hover:border-emerald-300 transition-all">
              <span className="text-xs font-bold text-emerald-700 tracking-wider uppercase">03</span>
              <h3 className="text-lg font-bold text-ink-950 mt-2">FIND OPPORTUNITIES</h3>
              <p className="mt-2 text-sm text-ink-600 leading-relaxed">
                Explore relevant collaborations, paid campaigns, product launches, and regional travel assignments.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-sand-200 shadow-xs hover:border-emerald-300 transition-all">
              <span className="text-xs font-bold text-emerald-700 tracking-wider uppercase">04</span>
              <h3 className="text-lg font-bold text-ink-950 mt-2">GROW TOGETHER</h3>
              <p className="mt-2 text-sm text-ink-600 leading-relaxed">
                Connect with other creators and build meaningful professional relationships across Central India.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Creator Categories Grid ───────────────────────── */}
      <section className="py-24 border-b border-sand-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-extrabold text-ink-950 tracking-tight">Creator Categories</h2>
              <p className="mt-2 text-sm text-ink-600">Discover talent across 18+ creative disciplines.</p>
            </div>
            <Link
              href="/creators"
              className="mt-4 sm:mt-0 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Browse all creators <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  href={`/creators?category=${encodeURIComponent(cat.name)}`}
                  className="p-4 rounded-xl border border-sand-200 bg-sand-50/50 hover:bg-emerald-50/50 hover:border-emerald-300 transition-all flex flex-col items-center text-center group"
                >
                  <div className="size-11 rounded-lg bg-white border border-sand-200 flex items-center justify-center text-ink-700 group-hover:text-emerald-700 group-hover:border-emerald-200 shadow-2xs mb-3 transition-colors">
                    <Icon className="size-5" />
                  </div>
                  <span className="text-sm font-bold text-ink-900 group-hover:text-emerald-800 transition-colors">
                    {cat.name}
                  </span>
                  <span className="text-xs text-ink-500 mt-1">{cat.count}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────── */}
      <section className="py-24 border-b border-sand-200 bg-sand-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-950 tracking-tight mb-16">
            How it works
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 text-left">
            {[
              { step: "01", title: "Create your profile", desc: "Share your bio, social platforms, and city." },
              { step: "02", title: "Showcase your work", desc: "Add your best photos, reels, and video links." },
              { step: "03", title: "Get discovered", desc: "Gain visibility in the verified public directory." },
              { step: "04", title: "Explore opportunities", desc: "Browse curated campaigns from regional brands." },
              { step: "05", title: "Build collaborations", desc: "Connect directly and execute impactful projects." },
            ].map((s) => (
              <div key={s.step} className="bg-white p-5 rounded-xl border border-sand-200">
                <span className="text-xs font-black text-emerald-700 font-mono">{s.step}</span>
                <h4 className="text-base font-bold text-ink-950 mt-2">{s.title}</h4>
                <p className="mt-1 text-xs text-ink-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Creators ─────────────────────────────── */}
      <section className="py-24 border-b border-sand-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-ink-950 tracking-tight">Featured Creators</h2>
            <p className="mt-3 text-sm text-ink-600">
              Meet authentic talent shaping the creative landscape of Chhattisgarh.
            </p>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-sand-100 animate-pulse" />
              ))}
            </div>
          ) : featuredCreators.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredCreators.map((creator) => (
                <Link
                  key={creator.id}
                  href={`/creators/${creator.slug}`}
                  className="group rounded-2xl border border-sand-200 bg-sand-50/50 hover:bg-white hover:border-emerald-300 hover:shadow-md transition-all overflow-hidden flex flex-col"
                >
                  <div className="aspect-4/3 bg-sand-200 overflow-hidden relative">
                    {creator.profilePhoto ? (
                      <img
                        src={creator.profilePhoto}
                        alt={creator.fullName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-ink-400 font-bold text-2xl">
                        {creator.fullName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    {creator.isVerified && (
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs text-xs font-semibold text-emerald-800 shadow-xs">
                        <CheckCircle2 className="size-3.5 fill-emerald-600 text-white" />
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                        <span>{creator.primaryCategory}</span>
                        <span>•</span>
                        <span>{creator.city}</span>
                      </div>
                      <h3 className="text-lg font-bold text-ink-950 mt-1.5 group-hover:text-emerald-800 transition-colors">
                        {creator.displayName || creator.fullName}
                      </h3>
                      {creator.bio && (
                        <p className="mt-2 text-sm text-ink-600 line-clamp-2 leading-relaxed">
                          {creator.bio}
                        </p>
                      )}
                    </div>
                    <div className="mt-6 pt-4 border-t border-sand-200 flex items-center justify-between text-xs font-medium text-ink-500">
                      <span>{creator.city}, Chhattisgarh</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold group-hover:translate-x-0.5 transition-transform">
                        View profile <ChevronRight className="size-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-sand-300 bg-sand-50">
              <Users className="size-10 text-ink-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-ink-900">Be among the first creators to join the network</h3>
              <p className="text-xs text-ink-500 mt-1 max-w-sm mx-auto">
                Applications are open. Create your profile to get featured in our inaugural creator showcase.
              </p>
              <Link
                href="/onboarding"
                className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-white bg-emerald-700 px-4 py-2 rounded-lg hover:bg-emerald-800"
              >
                Join as a Creator <ArrowRight className="size-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── For Brands ────────────────────────────────────── */}
      <section className="py-24 border-b border-sand-200 bg-ink-950 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Partner with authentic voices
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-3 text-white">
                Find the right creators for your next campaign.
              </h2>
              <p className="mt-6 text-lg text-ink-300 leading-relaxed">
                Discover regional talent, explore creator portfolios and connect with professionals who understand your audience across Chhattisgarh and Central India.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
                <Link
                  href="/creators"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-sm font-semibold text-ink-950 bg-white hover:bg-sand-100 px-6 py-3 rounded-xl transition-colors"
                >
                  Discover Creators
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/brand/enquire"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-sm font-medium text-white hover:text-sand-100 border border-ink-700 hover:border-ink-500 px-6 py-3 rounded-xl transition-colors"
                >
                  Submit Campaign Enquiry
                </Link>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-ink-900 border border-ink-800 space-y-4">
              <div className="flex items-start gap-4">
                <div className="size-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="size-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Zero Hidden Agency Commissions</h4>
                  <p className="text-xs text-ink-400 mt-1">Direct contact and agreed project budgets directly with creators.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="size-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="size-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Verified Regional Reach</h4>
                  <p className="text-xs text-ink-400 mt-1">Creators living in and connecting with your hyper-local target demographics.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="size-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="size-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Structured Deliverables</h4>
                  <p className="text-xs text-ink-400 mt-1">Transparent campaign briefs with explicit timelines and deliverables.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Transparency and Trust ────────────────────────── */}
      <section className="py-24 border-b border-sand-200 bg-sand-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-ink-950 tracking-tight">
            Better connections start with transparency.
          </h2>
          <p className="mt-4 text-base text-ink-600 max-w-2xl mx-auto">
            The platform aims to make creator discovery and collaboration clearer and safer through documented standards:
          </p>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {[
              {
                title: "Professional creator profiles",
                desc: "Real portfolios, equipment info, and genuine regional niches.",
              },
              {
                title: "Clear collaboration requirements",
                desc: "No vague agreements. Scope, rights, and payment terms upfront.",
              },
              {
                title: "Transparent campaign information",
                desc: "Explicit budgets, deliverables, and timelines before applying.",
              },
              {
                title: "Verified information labels",
                desc: "Clearly distinguishing self-reported data from reviewed proofs.",
              },
              {
                title: "Structured collaboration workflows",
                desc: "Track status from pitch to submission and final confirmation.",
              },
              {
                title: "Creator data privacy",
                desc: "No public leakage of private phone numbers or sensitive contracts.",
              },
            ].map((item, i) => (
              <div key={i} className="p-6 rounded-xl bg-white border border-sand-200">
                <div className="size-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs mb-3">
                  ✓
                </div>
                <h4 className="text-sm font-bold text-ink-950">{item.title}</h4>
                <p className="mt-1.5 text-xs text-ink-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ Section ───────────────────────────────────── */}
      <section className="py-24 border-b border-sand-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-ink-950 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm text-ink-600">
              Clear, honest answers about joining and using the network.
            </p>
          </div>

          <div className="divide-y divide-sand-200">
            {FAQS.map((faq, index) => (
              <div key={index} className="py-6">
                <h3 className="text-base font-bold text-ink-950 flex items-center gap-2">
                  <span className="text-emerald-700 font-mono text-sm">Q.</span> {faq.q}
                </h3>
                <p className="mt-2 text-sm text-ink-600 leading-relaxed pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final Registration CTA ────────────────────────── */}
      <section className="py-24 bg-gradient-to-br from-emerald-800 to-ink-950 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Ready to showcase your talent?
          </h2>
          <p className="mt-5 text-lg text-emerald-100 max-w-xl mx-auto">
            Join the creator community of Chhattisgarh today. Free to register, verified by humans.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/onboarding"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-base font-semibold text-ink-950 bg-white hover:bg-emerald-50 px-8 py-3.5 rounded-xl shadow-md transition-all"
            >
              Join the Network Now
              <ArrowRight className="size-5" />
            </Link>
            <Link
              href="/creators"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-base font-medium text-white hover:text-emerald-200 border border-emerald-600 px-8 py-3.5 rounded-xl transition-colors"
            >
              Explore Existing Creators
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="bg-sand-100 border-t border-sand-200 py-12 text-sm text-ink-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <Logo subtitle="Creator Network" />
              <p className="mt-3 text-xs text-ink-500 leading-relaxed">
                A professional home for creators in Chhattisgarh and Central India.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-ink-900 mb-3">Platform</h4>
              <ul className="space-y-2 text-xs">
                <li><Link href="/creators" className="hover:text-ink-950">Creator Directory</Link></li>
                <li><Link href="/onboarding" className="hover:text-ink-950">Join as Creator</Link></li>
                <li><Link href="/for-brands" className="hover:text-ink-950">For Brands</Link></li>
                <li><Link href="/brand/enquire" className="hover:text-ink-950">Campaign Enquiry</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-ink-900 mb-3">Community</h4>
              <ul className="space-y-2 text-xs">
                <li><Link href="/about" className="hover:text-ink-950">About Grovyn</Link></li>
                <li><Link href="/waiting-room" className="hover:text-ink-950">Waiting Room Status</Link></li>
                <li><a href="mailto:tech@grovyn.in" className="hover:text-ink-950">Support & Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-ink-900 mb-3">Legal & Trust</h4>
              <ul className="space-y-2 text-xs">
                <li><Link href="/privacy" className="hover:text-ink-950">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-ink-950">Terms of Service</Link></li>
                <li><span className="text-ink-400">Independent Initiative</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-sand-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-500">
            <p>© {new Date().getFullYear()} Grovyn Creator Network. All rights reserved.</p>
            <p>Built for the creators of Chhattisgarh, India.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
