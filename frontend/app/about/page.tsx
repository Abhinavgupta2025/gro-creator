"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ArrowLeft, Heart, Shield, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-sand-50 text-ink-900 flex flex-col justify-between">
      <header className="border-b border-sand-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-ink-950">
            <ArrowLeft className="size-4" /> Home
          </Link>
          <Link href="/"><Logo subtitle="About" /></Link>
          <Link href="/creators" className="text-xs font-semibold text-emerald-700">Explore Creators</Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-16 flex-1 space-y-10">
        <div>
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Our Story</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-950 tracking-tight mt-2">
            A professional home for creators in Chhattisgarh.
          </h1>
        </div>

        <div className="prose prose-sand max-w-none text-sm text-ink-700 leading-relaxed space-y-4">
          <p>
            Central India is home to extraordinary talent — photographers capturing the untouched waterfalls of Bastar, food creators celebrating traditional Chhattisgarhi cuisine, digital artists, musicians, filmmakers, and educators inspiring thousands every day.
          </p>
          <p>
            Yet, creative talent in regional hubs often lacks a dedicated, professional showcase. Brand sponsorships often bypass regional storytellers due to a lack of discoverable, verified data.
          </p>
          <p>
            <strong>Grovyn Creator Network</strong> was created to solve this problem. We are building a curated, human-moderated ecosystem where talent takes priority over follower counts, and brands can partner with confidence.
          </p>
          <p>
            The platform is an independent community initiative based in Chhattisgarh, with plans to expand across regional creator clusters throughout India.
          </p>
        </div>

        <div className="pt-6 border-t border-sand-200 flex flex-col sm:flex-row gap-4">
          <Link
            href="/onboarding"
            className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs text-center"
          >
            Join as a Creator
          </Link>
          <Link
            href="/creators"
            className="px-6 py-3 rounded-xl border border-sand-300 bg-white hover:bg-sand-50 text-ink-800 font-semibold text-xs text-center"
          >
            Explore the Directory
          </Link>
        </div>
      </main>

      <footer className="border-t border-sand-200 py-6 text-center text-xs text-ink-500 bg-white">
        © {new Date().getFullYear()} Grovyn Creator Network.
      </footer>
    </div>
  );
}
