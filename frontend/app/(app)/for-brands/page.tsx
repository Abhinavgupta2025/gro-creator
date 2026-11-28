"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ArrowRight, CheckCircle2, ShieldCheck, Users, Sparkles, Building2 } from "lucide-react";

export default function ForBrandsPage() {
  return (
    <div className="min-h-screen bg-sand-50 text-ink-900 flex flex-col justify-between">
      <header className="border-b border-sand-200 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/"><Logo subtitle="For Brands" /></Link>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/creators" className="text-ink-600 hover:text-ink-950">Explore Creators</Link>
            <Link href="/brand/enquire" className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-lg">
              Submit Campaign
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-16 flex-1 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Regional Influencer & Creator Marketing
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-ink-950 tracking-tight">
            Connect with authentic creators who understand your audience.
          </h1>
          <p className="text-base text-ink-600 leading-relaxed max-w-2xl mx-auto">
            Grovyn is Chhattisgarh&apos;s verified creator directory. Discover photographers, food bloggers, YouTubers, and video storytellers with genuine regional impact.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/brand/enquire"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs shadow-sm"
            >
              Start a Campaign Enquiry <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/creators"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-sand-300 bg-white hover:bg-sand-50 text-ink-800 font-semibold text-xs"
            >
              Browse Creator Directory
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-sand-200 space-y-2">
            <div className="size-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              01
            </div>
            <h3 className="text-base font-bold text-ink-950">Hyper-Local Relevance</h3>
            <p className="text-xs text-ink-600 leading-relaxed">
              Target specific cities including Raipur, Bilaspur, Durg-Bhilai, Bastar, and Korba with creators who live and create there.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-sand-200 space-y-2">
            <div className="size-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              02
            </div>
            <h3 className="text-base font-bold text-ink-950">Quality & Moderation</h3>
            <p className="text-xs text-ink-600 leading-relaxed">
              Every creator profile undergoes manual verification. We inspect portfolios, engagement authenticity, and past work samples.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-sand-200 space-y-2">
            <div className="size-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              03
            </div>
            <h3 className="text-base font-bold text-ink-950">Transparent Commercials</h3>
            <p className="text-xs text-ink-600 leading-relaxed">
              Work directly with talent on agreed deliverables. No opaque middleman markups or inflated follower metrics.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-sand-200 py-6 text-center text-xs text-ink-500 bg-white">
        © {new Date().getFullYear()} Grovyn Creator Network. Built for Chhattisgarh.
      </footer>
    </div>
  );
}
