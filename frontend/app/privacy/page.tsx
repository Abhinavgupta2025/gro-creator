"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-sand-50 text-ink-900 flex flex-col justify-between">
      <header className="border-b border-sand-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-ink-950">
            <ArrowLeft className="size-4" /> Home
          </Link>
          <Link href="/"><Logo subtitle="Privacy Policy" /></Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-16 flex-1 space-y-8 text-sm text-ink-700 leading-relaxed">
        <h1 className="text-3xl font-extrabold text-ink-950">Privacy Policy</h1>
        <p className="text-xs text-ink-500">Last updated: November 2026 • Compliant with Indian Digital Personal Data Protection (DPDP) Act</p>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-ink-900">1. Information We Collect</h2>
          <p>
            When you register on Grovyn Creator Network, we collect information you provide directly: your name, public display name, email address, profile picture, location (city/district/state), category of content, and public social media links.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-ink-900">2. Public vs. Private Information</h2>
          <p>
            <strong>Public Information:</strong> Your display name, biography, category, city, public portfolio links, and connected social media URLs are displayed on your public creator profile and directory listing when your profile is approved and set to public.
          </p>
          <p>
            <strong>Private Information:</strong> Your email address, phone number, account credentials, and collaboration pricing details are strictly confidential. We never expose phone numbers or personal documents publicly without explicit written consent.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-ink-900">3. How We Use Information</h2>
          <p>
            We use your information solely to provide directory discovery, manage campaign applications, communicate review decisions, and connect you with relevant brand opportunities. We do not sell or rent personal information to third-party data brokers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-ink-900">4. Account Deletion and Data Rights</h2>
          <p>
            You have the right to request deletion of your account and personal data at any time by contacting our data protection officer at <a href="mailto:tech@grovyn.in" className="text-emerald-700 underline">tech@grovyn.in</a>. All personal records will be securely purged according to our data retention schedule.
          </p>
        </section>
      </main>

      <footer className="border-t border-sand-200 py-6 text-center text-xs text-ink-500 bg-white">
        © {new Date().getFullYear()} Grovyn Creator Network.
      </footer>
    </div>
  );
}
