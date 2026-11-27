"use client";

import { useCallback, useState } from "react";
import { MotionConfig } from "motion/react";
import type { ModalKind } from "@/data/grovynData";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { DistrictTicker } from "@/components/landing/DistrictTicker";
import { WhatGrovynDoesSection } from "@/components/landing/WhatGrovynDoesSection";
import { CreatorJourneySection } from "@/components/landing/CreatorJourneySection";
import { WorkspaceSection } from "@/components/landing/WorkspaceSection";
import { BrandsSection } from "@/components/landing/BrandsSection";
import { CategoriesSection } from "@/components/landing/CategoriesSection";
import { CommunitySection } from "@/components/landing/CommunitySection";
import { ClosingSection } from "@/components/landing/ClosingSection";
import { Footer } from "@/components/landing/Footer";
import { ActionModal } from "@/components/landing/ActionModal";

export default function HomePage() {
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [modalCategory, setModalCategory] = useState<string | undefined>(undefined);
  const [modalBrief, setModalBrief] = useState<string | undefined>(undefined);
  const [selectedDistrict, setSelectedDistrict] = useState<string | undefined>(undefined);

  const handleOpenModal = useCallback(
    (kind: ModalKind, initialCategory?: string) => {
      if (initialCategory) {
        setSelectedCategory(initialCategory);
        setModalCategory(initialCategory);
      } else if (kind === "creator-apply" && selectedCategory) {
        setModalCategory(selectedCategory);
      }
      setModalBrief(undefined);
      setModalKind(kind);
    },
    [selectedCategory]
  );

  const handleCloseModal = useCallback(() => {
    setModalKind(null);
  }, []);

  const handleSendBrandBrief = useCallback((briefNote?: string) => {
    setModalBrief(briefNote);
    setModalKind("brand-enquiry");
  }, []);

  const handleSelectDistrict = useCallback((district: string) => {
    setSelectedDistrict(district);
    document.getElementById("for-brands")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F2ECE1] text-[#141413] flex flex-col font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#141413] focus:text-white focus:text-sm focus:rounded-md"
        >
          Skip to main content
        </a>

        <Navbar onOpenModal={(kind) => handleOpenModal(kind)} />

        <main id="main-content" className="flex-1">
          <HeroSection onOpenModal={handleOpenModal} />
          <DistrictTicker onSelectDistrict={handleSelectDistrict} />
          <WhatGrovynDoesSection />
          <CreatorJourneySection />
          <WorkspaceSection onOpenModal={(kind) => handleOpenModal(kind)} />
          <BrandsSection
            selectedDistrict={selectedDistrict}
            onSendBrief={handleSendBrandBrief}
          />
          <CategoriesSection
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) =>
              setSelectedCategory((curr) => (curr === cat ? null : cat))
            }
            onApplyWithCategory={(cat) => handleOpenModal("creator-apply", cat)}
          />
          <CommunitySection onSelectDistrict={handleSelectDistrict} />
          <ClosingSection onOpenModal={(kind) => handleOpenModal(kind)} />
        </main>

        <Footer onOpenModal={(kind) => handleOpenModal(kind)} />

        <ActionModal
          kind={modalKind}
          initialCategory={modalCategory}
          initialBrief={modalBrief}
          onClose={handleCloseModal}
          onSwitchModal={(nextKind) => setModalKind(nextKind)}
        />
      </div>
    </MotionConfig>
  );
}
