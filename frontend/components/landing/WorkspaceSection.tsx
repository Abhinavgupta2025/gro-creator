"use client";

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, ExternalLink, MapPin } from 'lucide-react';
import {
  SAMPLE_PUBLIC_PROFILE,
  WORKSPACE_TABS,
  type ModalKind,
  type ModuleRollout,
} from '../data/grovynData';
import { EditorialImage } from './EditorialImage';

interface WorkspaceSectionProps {
  onOpenModal: (kind: ModalKind) => void;
}

function StatusDot({ status }: { status: ModuleRollout }) {
  if (status === 'launch') {
    return (
      <span
        className="w-2.5 h-2.5 rounded-full bg-[#D6F836] border border-[#141413] shrink-0"
        aria-hidden="true"
      />
    );
  }
  if (status === 'rolling') {
    return (
      <span
        className="w-2.5 h-2.5 rounded-full bg-[#FF4B1F] border border-[#141413] shrink-0"
        aria-hidden="true"
      />
    );
  }
  return (
    <span
      className="w-2.5 h-2.5 rounded-full border border-dashed border-[#767167] shrink-0"
      aria-hidden="true"
    />
  );
}

export function WorkspaceSection({ onOpenModal }: WorkspaceSectionProps) {
  const [viewMode, setViewMode] = useState<'public' | 'workspace'>('workspace');
  const [activeTabId, setActiveTabId] = useState<string>(WORKSPACE_TABS[0]!.id);

  const activeTab = (WORKSPACE_TABS.find((t) => t.id === activeTabId) ?? WORKSPACE_TABS[0])!;

  return (
    <section
      id="workspace"
      className="bg-[#F2ECE1] border-t-2 border-[#141413] py-20 sm:py-28 scroll-mt-16"
    >
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Explanation + Two-Side Toggle */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A4741] mb-3">
              One Account, Two Sides
            </p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[0.96] tracking-[-0.035em] text-[#141413]">
              Your work deserves more than a scroll.
            </h2>
            <p className="mt-5 text-base leading-[1.68] text-[#4A4741]">
              Brands see a clean <strong className="text-[#141413]">public profile</strong>. You get
              a <strong className="text-[#141413]">private workspace</strong> behind it to keep your
              profile, opportunities, applications and collaborations organised.
            </p>

            {/* Smooth Pill Switch between Public Profile and Private Workspace */}
            <div
              role="tablist"
              aria-label="Preview Grovyn public profile or private workspace"
              className="mt-7 inline-flex items-center p-1 bg-[#FAF6EE] border-2 border-[#141413] rounded-full shadow-ink-sm"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'public'}
                onClick={() => setViewMode('public')}
                className={`relative px-5 py-2.5 text-sm font-semibold rounded-full transition-colors cursor-pointer ${
                  viewMode === 'public'
                    ? 'text-[#FAF6EE]'
                    : 'text-[#141413] hover:text-[#2538F5]'
                }`}
              >
                {viewMode === 'public' && (
                  <motion.span
                    layoutId="grovyn-preview-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 bg-[#141413] rounded-full"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">Public profile</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'workspace'}
                onClick={() => setViewMode('workspace')}
                className={`relative px-5 py-2.5 text-sm font-semibold rounded-full transition-colors cursor-pointer ${
                  viewMode === 'workspace'
                    ? 'text-[#FAF6EE]'
                    : 'text-[#141413] hover:text-[#2538F5]'
                }`}
              >
                {viewMode === 'workspace' && (
                  <motion.span
                    layoutId="grovyn-preview-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 bg-[#141413] rounded-full"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">Your workspace</span>
              </button>
            </div>

            {/* Three Honest Guarantees */}
            <ul className="mt-7 space-y-3.5 text-sm leading-[1.58] text-[#141413]">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#D6F836] border-2 border-[#141413] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-[#141413] stroke-[3]" aria-hidden="true" />
                </span>
                <span>
                  Your Instagram is optional to connect. Add your username and links and your
                  profile still works.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#D6F836] border-2 border-[#141413] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-[#141413] stroke-[3]" aria-hidden="true" />
                </span>
                <span>Your phone number, private email and payment details stay private.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#D6F836] border-2 border-[#141413] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-[#141413] stroke-[3]" aria-hidden="true" />
                </span>
                <span>
                  No made-up numbers. If something is shown, you&apos;ll know where it came from.
                </span>
              </li>
            </ul>
          </div>

          {/* Right Illustrative Preview Frame */}
          <div className="lg:col-span-7 relative">
            {/* Tilted Orange Illustrative Sticker */}
            <span className="absolute -top-3.5 right-4 sm:right-6 z-20 rotate-[2deg] bg-[#FF4B1F] text-[#141413] border-2 border-[#141413] shadow-ink-sm px-3 py-1 rounded font-mono text-[10.5px] font-bold uppercase tracking-[0.1em]">
              Illustrative Preview
            </span>

            <div className="bg-[#FAF6EE] border-2 border-[#141413] rounded-2xl shadow-ink-lg overflow-hidden">
              {/* Top Address / Visibility Bar */}
              <div className="px-4 sm:px-5 py-3 border-b-2 border-[#141413] bg-[#F2ECE1] flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-[#4A4741] truncate">
                  {viewMode === 'workspace'
                    ? 'Private · only you can see this'
                    : 'creator.grovyn.in/aaravsahu · Sample public profile'}
                </span>
                <span className="hidden sm:inline-block font-mono text-[10px] uppercase tracking-[0.08em] text-[#767167]">
                  {viewMode === 'workspace' ? 'Creator Workspace' : 'Public Discovery Page'}
                </span>
              </div>

              {/* Animated Transition between Public Profile & Private Workspace */}
              <div className="p-4 sm:p-5 min-h-[410px]">
                <AnimatePresence mode="wait">
                  {viewMode === 'workspace' ? (
                    <motion.div
                      key="workspace-view"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-4"
                    >
                      {/* Left 8-Module Navigation */}
                      <div
                        role="tablist"
                        aria-label="Private workspace modules"
                        className="sm:col-span-4 flex sm:flex-col gap-1.5 overflow-x-auto pb-1 sm:pb-0"
                      >
                        {WORKSPACE_TABS.map((tab) => {
                          const selected = tab.id === activeTab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={selected}
                              onClick={() => setActiveTabId(tab.id)}
                              className={`shrink-0 flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs sm:text-[13px] font-semibold border transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[#141413] text-[#FAF6EE] border-[#141413]'
                                  : 'bg-[#F2ECE1] text-[#141413] border-[#DED7C9] hover:border-[#141413]'
                              }`}
                            >
                              <StatusDot status={tab.status} />
                              <span className="truncate">{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Right Workspace Module Detail */}
                      <div className="sm:col-span-8 flex flex-col justify-between gap-3.5">
                        <div className="space-y-3.5">
                          <div className="p-4 sm:p-5 bg-[#F2ECE1] border-2 border-[#141413] rounded-xl">
                            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#4A4741]">
                              {activeTab.sectionTag}
                            </p>

                            {activeTab.checklist ? (
                              <ul className="mt-3 space-y-2.5 text-sm text-[#141413]">
                                {activeTab.checklist.map((item) => (
                                  <li key={item} className="flex items-center gap-2.5">
                                    <span
                                      className="w-4 h-4 rounded-[4px] border-2 border-[#141413] bg-[#FAF6EE] shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <>
                                <h3 className="mt-2 font-display text-lg font-extrabold text-[#141413]">
                                  {activeTab.heading}
                                </h3>
                                <p className="mt-1.5 text-sm leading-[1.6] text-[#4A4741]">
                                  {activeTab.body}
                                </p>
                              </>
                            )}
                          </div>

                          <div className="p-4 bg-[#FAF6EE] border-2 border-[#141413] rounded-xl">
                            <p className="text-sm font-bold text-[#141413]">
                              {activeTab.secondaryTitle}
                            </p>
                            <p className="mt-1 text-xs sm:text-sm leading-[1.6] text-[#4A4741]">
                              {activeTab.secondaryBody}
                            </p>
                          </div>
                        </div>

                        {/* Honest Rollout Status Legend */}
                        <div className="pt-1 flex flex-wrap items-center gap-4 text-[11px] text-[#4A4741]">
                          <span className="inline-flex items-center gap-1.5">
                            <StatusDot status="launch" />
                            <span>At launch</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <StatusDot status="rolling" />
                            <span>Rolling out</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <StatusDot status="planned" />
                            <span>Planned</span>
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="public-profile-view"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-4"
                    >
                      {/* Profile Header */}
                      <div className="p-4 bg-[#F2ECE1] border-2 border-[#141413] rounded-xl flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <EditorialImage
                            src={SAMPLE_PUBLIC_PROFILE.avatar}
                            alt={SAMPLE_PUBLIC_PROFILE.avatarAlt}
                            className="w-16 h-16 rounded-xl border-2 border-[#141413] shrink-0"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-xl font-extrabold text-[#141413]">
                                {SAMPLE_PUBLIC_PROFILE.name}
                              </h3>
                              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] bg-[#D6F836] border border-[#141413] px-2 py-0.5 rounded">
                                Sample
                              </span>
                            </div>
                            <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#4A4741]">
                              <MapPin className="w-3.5 h-3.5 text-[#FF4B1F]" aria-hidden="true" />
                              <span>{SAMPLE_PUBLIC_PROFILE.location}</span>
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {SAMPLE_PUBLIC_PROFILE.categories.map((cat) => (
                                <span
                                  key={cat}
                                  className="text-[11px] font-semibold bg-[#FAF6EE] border border-[#141413] px-2 py-0.5 rounded-full text-[#141413]"
                                >
                                  {cat}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenModal('brand-enquiry')}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF6EE] bg-[#141413] hover:bg-[#2538F5] rounded-full shadow-orange shrink-0 transition-colors cursor-pointer"
                        >
                          <span>Send Enquiry</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Short Intro + Social Links */}
                      <div className="px-1 space-y-3">
                        <p className="text-sm leading-[1.6] text-[#4A4741]">
                          {SAMPLE_PUBLIC_PROFILE.intro}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {SAMPLE_PUBLIC_PROFILE.socialLinks.map((link) => (
                            <span
                              key={link.label}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F2ECE1] border border-[#141413] rounded-md font-mono text-[11px] text-[#141413]"
                            >
                              <ExternalLink className="w-3 h-3 text-[#2538F5]" aria-hidden="true" />
                              <strong className="font-semibold">{link.label}:</strong>
                              <span className="text-[#4A4741]">{link.value}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Featured Work Portfolio Grid */}
                      <div>
                        <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#767167] mb-2">
                          Featured Work · Illustrative Portfolio
                        </p>
                        <div className="grid grid-cols-3 gap-2.5">
                          {SAMPLE_PUBLIC_PROFILE.featuredWork.map((piece) => (
                            <div
                              key={piece.title}
                              className="bg-[#F2ECE1] border-2 border-[#141413] rounded-lg overflow-hidden"
                            >
                              <EditorialImage
                                src={piece.image}
                                alt={piece.alt}
                                className="aspect-[4/3] w-full"
                              />
                              <div className="p-2">
                                <p className="text-xs font-bold text-[#141413] truncate">
                                  {piece.title}
                                </p>
                                <p className="font-mono text-[10px] text-[#4A4741] truncate">
                                  {piece.format}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
