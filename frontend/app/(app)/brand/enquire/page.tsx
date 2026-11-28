"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { api } from "@/lib/api";
import { ArrowLeft, CheckCircle2, Send, Building2 } from "lucide-react";

export default function BrandEnquirePage() {
  const [form, setForm] = useState({
    businessName: "",
    contactPerson: "",
    email: "",
    phone: "",
    industry: "Tourism & Hospitality",
    budgetRange: "₹25,000 - ₹50,000",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.brands.submitEnquiry(form);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Failed to submit enquiry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sand-50 text-ink-900 flex flex-col justify-between">
      <header className="border-b border-sand-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-ink-950">
            <ArrowLeft className="size-4" /> Back to Home
          </Link>
          <Link href="/"><Logo subtitle="For Brands" /></Link>
          <Link href="/creators" className="text-xs font-semibold text-emerald-700">Explore Creators</Link>
        </div>
      </header>

      <main className="max-w-xl w-full mx-auto px-4 py-12 flex-1">
        <div className="bg-white rounded-3xl border border-sand-200 p-8 sm:p-10 shadow-xs">
          {submitted ? (
            <div className="text-center py-8 space-y-4">
              <div className="size-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="size-8" />
              </div>
              <h1 className="text-2xl font-bold text-ink-950">Enquiry Received</h1>
              <p className="text-xs text-ink-600 leading-relaxed max-w-sm mx-auto">
                Thank you for connecting with Grovyn Creator Network. Our brand partnerships team will review your campaign requirements and reach out within 24 hours.
              </p>
              <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/creators"
                  className="px-6 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
                >
                  Explore Creator Directory
                </Link>
                <Link
                  href="/"
                  className="px-6 py-2.5 rounded-xl border border-sand-200 text-ink-700 text-xs font-semibold"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="text-center sm:text-left mb-6">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-2">
                  <Building2 className="size-3.5" /> Brand Partnerships
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-950 tracking-tight">
                  Launch a Creator Campaign
                </h1>
                <p className="text-xs text-ink-600 mt-1">
                  Connect with vetted creators in Chhattisgarh for authentic brand storytelling.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-700 mb-1">Business / Brand Name *</label>
                  <input
                    required
                    type="text"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="e.g. Bastar Heritage & Crafts"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs focus:outline-emerald-600 bg-sand-50/40"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink-700 mb-1">Contact Person *</label>
                    <input
                      required
                      type="text"
                      value={form.contactPerson}
                      onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs focus:outline-emerald-600 bg-sand-50/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-700 mb-1">Work Email *</label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="partnerships@brand.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs focus:outline-emerald-600 bg-sand-50/40"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink-700 mb-1">Phone / WhatsApp (Optional)</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs focus:outline-emerald-600 bg-sand-50/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-700 mb-1">Industry</label>
                    <select
                      value={form.industry}
                      onChange={(e) => setForm({ ...form, industry: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs focus:outline-emerald-600 bg-sand-50/40"
                    >
                      <option>Tourism & Hospitality</option>
                      <option>Food & Beverages</option>
                      <option>Fashion & Apparel</option>
                      <option>Tech & Consumer Apps</option>
                      <option>Real Estate & Retail</option>
                      <option>Government / Cultural NGO</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-700 mb-1">Estimated Campaign Budget</label>
                  <select
                    value={form.budgetRange}
                    onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs focus:outline-emerald-600 bg-sand-50/40"
                  >
                    <option>Under ₹25,000</option>
                    <option>₹25,000 - ₹50,000</option>
                    <option>₹50,000 - ₹1,00,000</option>
                    <option>₹1,00,000 - ₹5,00,000</option>
                    <option>Custom / Enterprise</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-700 mb-1">Campaign Objective & Deliverables *</label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us what you're planning — product launch, video reels, food reviews, photo shoot, event coverage, or general brand awareness…"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sand-300 text-xs focus:outline-emerald-600 bg-sand-50/40"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs shadow-md transition-colors cursor-pointer disabled:opacity-50"
              >
                {loading ? "Submitting…" : "Submit Brand Enquiry"}
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="border-t border-sand-200 py-6 text-center text-xs text-ink-500 bg-white">
        © {new Date().getFullYear()} Grovyn Creator Network. All rights reserved.
      </footer>
    </div>
  );
}
