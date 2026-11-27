"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-sand-50 text-ink-900 flex flex-col justify-between">
      <header className="border-b border-sand-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-ink-950">
            <ArrowLeft className="size-4" /> Home
          </Link>
          <Link href="/"><Logo subtitle="Terms of Service" /></Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-16 flex-1 space-y-8 text-sm text-ink-700 leading-relaxed">
        <h1 className="text-3xl font-extrabold text-ink-950">Terms of Service</h1>
        <p className="text-xs text-ink-500">Effective as of November 2026</p>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-ink-900">1. Acceptance of Terms</h2>
          <p>
            By accessing or registering with Grovyn Creator Network (&ldquo;Platform&rdquo;), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Platform.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-ink-900">2. No Guarantee of Paid Work</h2>
          <p>
            Grovyn Creator Network is a discovery and connection platform. Registration and approval of a creator profile does NOT guarantee brand collaborations, campaign selections, or financial compensation. Collaboration terms, deliverables, and payment are negotiated between brands and creators.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-ink-900">3. Independent Initiative</h2>
          <p>
            Grovyn is an independent creative platform and does not claim official government affiliation or endorsement unless an explicit public partnership is formally announced.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-ink-900">4. Community Guidelines and Conduct</h2>
          <p>
            Creators and brands agree to provide accurate information and refrain from submitting fraudulent profiles, artificial engagement numbers, defamatory materials, or copyright-infringing content. The Platform reserves the right to suspend or remove profiles that violate these standards.
          </p>
        </section>
      </main>

      <footer className="border-t border-sand-200 py-6 text-center text-xs text-ink-500 bg-white">
        © {new Date().getFullYear()} Grovyn Creator Network.
      </footer>
    </div>
  );
}
