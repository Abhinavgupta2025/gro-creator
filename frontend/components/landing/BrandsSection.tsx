"use client";

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  BRAND_EXPLORER_CATEGORIES,
  BRAND_EXPLORER_LOCATIONS,
  BRAND_USE_CASES,
} from '../data/grovynData';

interface BrandsSectionProps {
  selectedDistrict?: string;
  onSendBrief: (briefNote?: string) => void;
}

export function BrandsSection({ selectedDistrict, onSendBrief }: BrandsSectionProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('music');
  const [selectedLocation, setSelectedLocation] = useState<string>('Jagdalpur');

  useEffect(() => {
    if (selectedDistrict && BRAND_EXPLORER_LOCATIONS.includes(selectedDistrict)) {
      setSelectedLocation(selectedDistrict);
    }
  }, [selectedDistrict]);

  const activeCategory =
    BRAND_EXPLORER_CATEGORIES.find((c) => c.id === selectedCategoryId) ??
    BRAND_EXPLORER_CATEGORIES[0]!;

  const handleSendBrief = () => {
    const locationPhrase =
      selectedLocation === 'Anywhere in CG' ? 'Chhattisgarh' : selectedLocation;
    onSendBrief(
      `Looking for ${activeCategory.pluralLabel} (${activeCategory.fullCategory}) in ${locationPhrase}.`
    );
  };

  return (
    <section
      id="for-brands"
      className="bg-[#2538F5] text-white border-t-2 border-[#141413] py-20 sm:py-28 scroll-mt-16"
    >
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy & Brand CTA */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <span className="inline-block -rotate-[1.5deg] bg-[#FAF6EE] text-[#141413] border-2 border-[#141413] shadow-ink-sm px-3 py-1 rounded font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] mb-5">
              For Brands and Agencies
            </span>

            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.85rem] font-extrabold leading-[0.95] tracking-[-0.035em] text-white">
              Looking for creators? Start here.
            </h2>

            <p className="mt-5 text-base sm:text-[17px] leading-[1.68] text-white/90 max-w-[46ch]">
              Discover regional creators, explore their work and connect with the right talent for
              your next campaign. Search by category, location and creative style, without
              scrolling Instagram for an afternoon.
            </p>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onSendBrief()}
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-[15px] font-bold text-[#141413] bg-[#D6F836] border-2 border-[#141413] rounded-full shadow-ink hover:-translate-y-0.5 hover:bg-[#FAF6EE] active:translate-y-0 transition-all cursor-pointer"
              >
                <span>I&apos;m a Brand / Agency</span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </button>
            </div>
          </motion.div>

          {/* Right Interactive Filter Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="bg-[#F2ECE1] text-[#141413] border-2 border-[#141413] rounded-2xl shadow-ink-lg p-6 sm:p-7">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A4741]">
                Explore Creators · Try the Filters
              </p>

              {/* Category Chips */}
              <div className="mt-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#767167] mb-2">
                  Category
                </p>
                <div className="flex flex-wrap gap-2">
                  {BRAND_EXPLORER_CATEGORIES.map((cat) => {
                    const selected = cat.id === selectedCategoryId;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold rounded-full border-[1.5px] border-[#141413] transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#141413] text-[#FAF6EE] -translate-y-0.5'
                            : 'bg-[#FAF6EE] text-[#141413] hover:bg-[#D6F836]'
                        }`}
                      >
                        {cat.chipLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Location Chips */}
              <div className="mt-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#767167] mb-2">
                  Location
                </p>
                <div className="flex flex-wrap gap-2">
                  {BRAND_EXPLORER_LOCATIONS.map((loc) => {
                    const selected = loc === selectedLocation;
                    return (
                      <button
                        key={loc}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSelectedLocation(loc)}
                        className={`px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold rounded-full border-[1.5px] border-[#141413] transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#141413] text-[#FAF6EE] -translate-y-0.5'
                            : 'bg-[#FAF6EE] text-[#141413] hover:bg-[#D6F836]'
                        }`}
                      >
                        {loc}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Filter Preview Readout */}
              <div className="mt-5 pt-5 border-t border-dashed border-[#141413]/40">
                <p className="font-display text-2xl sm:text-[1.7rem] font-extrabold tracking-[-0.025em] text-[#141413]">
                  <span className="bg-[#D6F836] px-2 py-0.5 rounded-sm">
                    {activeCategory.pluralLabel}
                  </span>{' '}
                  in {selectedLocation === 'Anywhere in CG' ? 'Chhattisgarh' : selectedLocation}
                </p>
                <p className="mt-2.5 text-xs sm:text-sm leading-[1.6] text-[#4A4741]">
                  The public directory opens with our founding cohort. Send us this brief and
                  we&apos;ll get in touch when matching profiles are live.
                </p>

                <button
                  type="button"
                  onClick={handleSendBrief}
                  className="mt-4 inline-flex items-center justify-center px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-orange hover:-translate-y-0.5 hover:bg-[#2538F5] active:translate-y-0 transition-all cursor-pointer"
                >
                  Send this brief
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 6 Practical Use-Case Grid */}
        <div className="mt-14 pt-8 border-t border-white/25 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7">
          {BRAND_USE_CASES.map((item) => (
            <div key={item.title}>
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#D6F836]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-[1.6] text-white/90">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
